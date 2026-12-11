const json = (value, status = 200) => new Response(value === null ? null : JSON.stringify(value), {
  status,
  headers: value === null ? {} : { "content-type": "application/json; charset=utf-8" },
});

class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const fail = (status, code, message) => { throw new ApiError(status, code, message); };
const quoteLike = (value) => value.replace(/[\\%_]/g, (char) => `\\${char}`);

function bookInput(body, partial = false) {
  const fields = ["title", "author", "category", "color", "mark", "summary", "description", "cover", "location"];
  const limits = { title: 100, author: 100, category: 40, color: 30, mark: 80, summary: 200, description: 1000, cover: 500, location: 80 };
  const input = {};
  for (const field of fields) {
    if (body[field] === undefined && partial) continue;
    if (body[field] === undefined) {
      if (["title", "author"].includes(field)) fail(400, "INVALID_INPUT", `${field === "title" ? "书名" : "作者"}不能为空。`);
      continue;
    }
    if (field === "cover" && body[field] === null) { input.cover = null; continue; }
    if (typeof body[field] !== "string") fail(400, "INVALID_INPUT", `${field}必须是文本。`);
    const value = body[field].trim();
    if (["title", "author"].includes(field) && !value) fail(400, "INVALID_INPUT", `${field === "title" ? "书名" : "作者"}不能为空。`);
    if (value.length > limits[field]) fail(400, "INVALID_INPUT", `${field}长度不能超过 ${limits[field]} 个字符。`);
    input[field] = value;
  }
  if (body.stock !== undefined) {
    if (!Number.isInteger(body.stock) || body.stock < 0 || body.stock > 999) fail(400, "INVALID_STOCK", "库存必须是 0 到 999 之间的整数。");
    input.stock = body.stock;
  } else if (!partial) fail(400, "INVALID_STOCK", "请填写正确的库存数量。");
  if (!partial) {
    input.category ||= "未分类";
    input.color ||= "sand";
    input.mark ||= "CLASS LIBRARY";
    input.summary ||= "";
    input.description ||= input.summary;
    input.location ||= "书架";
  }
  return input;
}

function readId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) fail(400, "INVALID_ID", "图书编号必须是正整数。");
  return id;
}

function copyCode(bookId, number) {
  return `BK-${String(bookId).padStart(3, "0")}-${String(number).padStart(2, "0")}`;
}

async function getBooks(db, { id, search = "", category = "" } = {}) {
  const where = [];
  const values = [];
  where.push('b."isActive" = 1');
  if (id !== undefined) { where.push('b."id" = ?'); values.push(id); }
  if (category && category !== "全部") { where.push('b."category" = ?'); values.push(category); }
  if (search) {
    where.push('(b."title" LIKE ? ESCAPE \'\\\' OR b."author" LIKE ? ESCAPE \'\\\' OR b."category" LIKE ? ESCAPE \'\\\')');
    const pattern = `%${quoteLike(search)}%`;
    values.push(pattern, pattern, pattern);
  }
  const sql = `SELECT b.* FROM "Book" b ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY b."id" ASC`;
  const result = await db.prepare(sql).bind(...values).all();
  const books = result.results || [];
  if (!books.length) return [];
  const ids = books.map((book) => book.id);
  const placeholders = ids.map(() => "?").join(",");
  const copiesResult = await db.prepare(`SELECT "code", "location", "status", "bookId" FROM "BookCopy" WHERE "isActive" = 1 AND "bookId" IN (${placeholders}) ORDER BY "code" ASC`).bind(...ids).all();
  const copiesByBook = new Map(ids.map((bookId) => [bookId, []]));
  for (const copy of copiesResult.results || []) {
    copiesByBook.get(copy.bookId)?.push({ code: copy.code, location: copy.location, status: copy.status === "BORROWED" ? "borrowed" : "available" });
  }
  return books.map((book) => ({ ...book, copies: copiesByBook.get(book.id) || [] }));
}

const encoder = new TextEncoder();
// Cloudflare Workers currently rejects PBKDF2 iteration counts above 100,000.
const passwordIterations = 100000;

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function passwordDigest(password, salt, iterations = passwordIterations) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

async function hashPassword(password) {
  const salt = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(16)));
  const digest = await passwordDigest(password, encoder.encode(salt));
  return `pbkdf2$${passwordIterations}$${salt}$${bytesToBase64Url(digest)}`;
}

async function verifyPassword(password, encoded) {
  const [algorithm, iterationText, saltText, digestText] = String(encoded || "").split("$");
  if (algorithm !== "pbkdf2" || !/^\d+$/.test(iterationText || "") || !saltText || !digestText) return false;
  const expected = base64UrlToBytes(digestText);
  // 与 Express 和种子账号统一使用盐字符串；兼容旧 Worker 的字节盐账号。
  for (const salt of [encoder.encode(saltText), base64UrlToBytes(saltText)]) {
    const actual = await passwordDigest(password, salt, Number(iterationText));
    if (actual.length !== expected.length) continue;
    let difference = 0;
    for (let index = 0; index < actual.length; index += 1) difference |= actual[index] ^ expected[index];
    if (difference === 0) return true;
  }
  return false;
}

async function jwtKey(env) {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) fail(503, "AUTH_NOT_CONFIGURED", "登录服务尚未配置密钥。");
  return crypto.subtle.importKey("raw", encoder.encode(env.JWT_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function signToken(user, env) {
  const header = bytesToBase64Url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const payload = bytesToBase64Url(encoder.encode(JSON.stringify({ sub: String(user.id), username: user.username, role: user.role, exp: Math.floor(Date.now() / 1000) + 28800 })));
  const input = `${header}.${payload}`;
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await jwtKey(env), encoder.encode(input)));
  return `${input}.${bytesToBase64Url(signature)}`;
}

async function authenticatedUser(request, db, env) {
  const authorization = request.headers.get("authorization") || "";
  const parts = authorization.startsWith("Bearer ") ? authorization.slice(7).split(".") : [];
  if (parts.length !== 3) fail(401, "UNAUTHORIZED", "请先登录后再操作。");
  let payload;
  try {
    const key = await jwtKey(env);
    const verified = await crypto.subtle.verify("HMAC", key, base64UrlToBytes(parts[2]), encoder.encode(`${parts[0]}.${parts[1]}`));
    if (!verified) fail(401, "UNAUTHORIZED", "登录状态已失效，请重新登录。");
    payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[1])));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    fail(401, "UNAUTHORIZED", "登录状态无效，请重新登录。");
  }
  if (!payload?.sub || payload.exp <= Math.floor(Date.now() / 1000)) fail(401, "UNAUTHORIZED", "登录状态已失效，请重新登录。");
  const user = await db.prepare('SELECT "id", "username", "role" FROM "User" WHERE "id" = ?').bind(Number(payload.sub)).first();
  if (!user) fail(401, "UNAUTHORIZED", "账号不存在，请重新登录。");
  return user;
}

function requireAdmin(user) {
  if (user.role !== "ADMIN") fail(403, "FORBIDDEN", "该操作仅管理员可用。");
}

async function readBody(request) {
  try { return await request.json(); }
  catch { fail(400, "INVALID_JSON", "请求内容不是有效的 JSON。"); }
}

async function getRecord(db, id, userId) {
  return db.prepare(`SELECT r."id", r."userId", u."username" AS "studentId", b."title" AS "bookTitle", b."author" AS "bookAuthor", r."borrowedAt", r."returnedAt", r."status", c."bookId", c."code" AS "copyCode"
    FROM "BorrowRecord" r JOIN "BookCopy" c ON c."id" = r."bookCopyId" JOIN "User" u ON u."id" = r."userId" LEFT JOIN "Book" b ON b."id" = c."bookId"
    WHERE r."id" = ? AND r."userId" = ?`).bind(id, userId).first();
}

function recordResponse(record) {
  return { id: record.id, userId: record.userId, studentId: record.studentId, bookId: record.bookId, bookTitle: record.bookTitle, bookAuthor: record.bookAuthor, copyCode: record.copyCode,
    borrowedAt: record.borrowedAt, returnedAt: record.returnedAt, status: record.status === "RETURNED" ? "returned" : "borrowed" };
}

async function returnRecord(db, id, userId) {
  const before = await getRecord(db, id, userId);
  if (!before) fail(404, "RECORD_NOT_FOUND", "找不到对应的借阅记录。");
  if (before.status !== "BORROWED" || before.returnedAt) fail(409, "ALREADY_RETURNED", "这本书的记录已经归还。");
  try {
    const result = await db.prepare(`UPDATE "BorrowRecord" SET "status" = 'RETURNED', "returnedAt" = ?
      WHERE "id" = ? AND "userId" = ? AND "status" = 'BORROWED'`).bind(new Date().toISOString(), id, userId).run();
    // D1 changes 包含触发器更新的副本和库存，成功时可能大于 1。
    if (result.meta.changes === 0) fail(409, "ALREADY_RETURNED", "这条借阅记录已被归还，请刷新页面。");
  } catch (error) {
    if (String(error.message).includes("COPY_STATE_CONFLICT")) fail(409, "COPY_STATE_CONFLICT", "副本状态异常，归还未完成。");
    if (String(error.message).includes("STOCK_STATE_CONFLICT")) fail(409, "STOCK_STATE_CONFLICT", "库存状态异常，归还未完成。");
    throw error;
  }
  const updated = await getRecord(db, id, userId);
  return recordResponse(updated);
}

async function routeApi(request, env) {
  const { DB: db } = env;
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const path = url.pathname.replace(/\/$/, "") || "/";

  if (path === "/api/health" && method === "GET") {
    await db.prepare("SELECT 1").first();
    return json({ status: "ok", database: "connected" });
  }

  if (path === "/api/auth/register" && method === "POST") {
    const body = await readBody(request);
    const studentId = typeof body?.studentId === "string" ? body.studentId.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!/^[A-Za-z0-9_-]{3,32}$/.test(studentId)) fail(400, "INVALID_STUDENT_ID", "学号需为 3 到 32 位字母、数字或短横线。");
    if (password.length < 8 || password.length > 72) fail(400, "INVALID_PASSWORD", "密码长度需为 8 到 72 个字符。");
    // 配置错误必须在创建账号前返回，避免注册失败却占用了学号。
    await jwtKey(env);
    try {
      const created = await db.prepare('INSERT INTO "User" ("username","passwordHash","role") VALUES (?,?,\'STUDENT\')').bind(studentId, await hashPassword(password)).run();
      const user = { id: Number(created.meta.last_row_id), username: studentId, role: "STUDENT" };
      return json({ token: await signToken(user, env), user: { studentId, role: user.role } }, 201);
    } catch (error) {
      if (String(error.message).includes("UNIQUE constraint failed")) fail(409, "STUDENT_ID_EXISTS", "这个学号已经注册。");
      throw error;
    }
  }

  if (path === "/api/auth/login" && method === "POST") {
    const body = await readBody(request);
    const studentId = typeof body?.studentId === "string" ? body.studentId.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!studentId || !password) fail(400, "MISSING_CREDENTIALS", "请输入学号和密码。");
    const user = await db.prepare('SELECT "id","username","passwordHash","role" FROM "User" WHERE "username" = ?').bind(studentId).first();
    if (!user || !(await verifyPassword(password, user.passwordHash))) fail(401, "INVALID_CREDENTIALS", "学号或密码错误。");
    return json({ token: await signToken(user, env), user: { studentId: user.username, role: user.role } });
  }

  if (path === "/api/auth/me" && method === "GET") {
    const user = await authenticatedUser(request, db, env);
    return json({ studentId: user.username, role: user.role });
  }

  if (path === "/api/books" && method === "GET") {
    const search = (url.searchParams.get("search") || "").trim();
    const category = (url.searchParams.get("category") || "").trim();
    if (search.length > 100 || category.length > 40) fail(400, "INVALID_QUERY", "搜索条件过长。");
    return json(await getBooks(db, { search, category }));
  }

  if (path === "/api/books" && method === "POST") {
    requireAdmin(await authenticatedUser(request, db, env));
    const input = bookInput(await readBody(request));
    const now = new Date().toISOString();
    const created = await db.prepare(`INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock","createdAt","updatedAt")
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`).bind(input.title, input.author, input.category, input.color, input.mark, input.summary, input.description, input.cover ?? null, input.stock, input.stock, now, now).run();
    const id = Number(created.meta.last_row_id);
    if (input.stock > 0) {
      const statements = Array.from({ length: input.stock }, (_, index) => db.prepare(`INSERT INTO "BookCopy" ("code","location","bookId") VALUES (?,?,?)`).bind(copyCode(id, index + 1), input.location, id));
      await db.batch(statements);
    }
    return json((await getBooks(db, { id }))[0], 201);
  }

  const borrowMatch = path.match(/^\/api\/books\/(\d+)\/borrow$/);
  if (borrowMatch && method === "POST") {
    const bookId = readId(borrowMatch[1]);
    const body = await readBody(request);
    const code = typeof body.copyCode === "string" ? body.copyCode.trim() : "";
    if (code.length > 40) fail(400, "INVALID_INPUT", "副本编号无效。");
    const user = await authenticatedUser(request, db, env);
    const recordId = `loan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      const inserted = await db.prepare(`INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status")
        SELECT ?, ?, c."id", 'BORROWED' FROM "BookCopy" c JOIN "Book" b ON b."id" = c."bookId"
      WHERE c."bookId" = ? AND c."isActive" = 1 AND c."status" = 'AVAILABLE' AND b."isActive" = 1 AND b."availableStock" > 0
        AND (? = '' OR c."code" = ?) ORDER BY c."code" ASC LIMIT 1`).bind(recordId, user.id, bookId, code, code).run();
      if (inserted.meta.changes === 0) fail(409, "OUT_OF_STOCK", code ? "该副本当前不可借。" : "当前没有可借副本。");
    } catch (error) {
      if (String(error.message).includes("OUT_OF_STOCK")) fail(409, "OUT_OF_STOCK", "当前没有可借副本。");
      if (String(error.message).includes("COPY_NOT_AVAILABLE")) fail(409, "COPY_ALREADY_BORROWED", "该副本已被借出，请刷新页面。");
      throw error;
    }
    return json(recordResponse(await getRecord(db, recordId, user.id)), 201);
  }

  if (path === "/api/borrow-records" && method === "GET") {
    const user = await authenticatedUser(request, db, env);
    const records = user.role === "ADMIN"
      ? await db.prepare(`SELECT r."id", r."userId", u."username" AS "studentId", b."title" AS "bookTitle", b."author" AS "bookAuthor", r."borrowedAt", r."returnedAt", r."status", c."bookId", c."code" AS "copyCode"
          FROM "BorrowRecord" r JOIN "BookCopy" c ON c."id" = r."bookCopyId" JOIN "User" u ON u."id" = r."userId" LEFT JOIN "Book" b ON b."id" = c."bookId"
          ORDER BY r."borrowedAt" DESC`).all()
      : await db.prepare(`SELECT r."id", r."userId", u."username" AS "studentId", b."title" AS "bookTitle", b."author" AS "bookAuthor", r."borrowedAt", r."returnedAt", r."status", c."bookId", c."code" AS "copyCode"
          FROM "BorrowRecord" r JOIN "BookCopy" c ON c."id" = r."bookCopyId" JOIN "User" u ON u."id" = r."userId" LEFT JOIN "Book" b ON b."id" = c."bookId"
          WHERE r."userId" = ? ORDER BY r."borrowedAt" DESC`).bind(user.id).all();
    return json((records.results || []).map(recordResponse));
  }

  const recordReturnMatch = path.match(/^\/api\/borrow-records\/([^/]+)\/return$/);
  if (recordReturnMatch && method === "POST") {
    const user = await authenticatedUser(request, db, env);
    const id = decodeURIComponent(recordReturnMatch[1]);
    if (!id || id.length > 100) fail(400, "INVALID_ID", "借阅记录编号无效。");
    return json(await returnRecord(db, id, user.id));
  }

  const oldReturnMatch = path.match(/^\/api\/books\/(\d+)\/return$/);
  if (oldReturnMatch && method === "POST") {
    const bookId = readId(oldReturnMatch[1]);
    const user = await authenticatedUser(request, db, env);
    const body = await readBody(request);
    const record = await db.prepare(`SELECT r."id" FROM "BorrowRecord" r JOIN "BookCopy" c ON c."id" = r."bookCopyId"
      WHERE r."userId" = ? AND r."status" = 'BORROWED' AND c."bookId" = ?
      AND (? = '' OR r."id" = ?) AND (? = '' OR c."code" = ?) ORDER BY r."borrowedAt" ASC LIMIT 1`)
      .bind(user.id, bookId, body.recordId || "", body.recordId || "", body.copyCode || "", body.copyCode || "").first();
    if (!record) fail(409, "ACTIVE_RECORD_NOT_FOUND", "没有找到这本书对应的未归还记录。");
    return json(await returnRecord(db, record.id, user.id));
  }

  const bookIdMatch = path.match(/^\/api\/books\/(\d+)$/);
  if (bookIdMatch) {
    const id = readId(bookIdMatch[1]);
    if (method === "GET") {
      const book = (await getBooks(db, { id }))[0];
      if (!book) fail(404, "BOOK_NOT_FOUND", "找不到这本书。");
      return json(book);
    }
    if (method === "PUT") {
      requireAdmin(await authenticatedUser(request, db, env));
      const input = bookInput(await readBody(request));
      const current = await db.prepare('SELECT * FROM "Book" WHERE "id" = ? AND "isActive" = 1').bind(id).first();
      if (!current) fail(404, "BOOK_NOT_FOUND", "找不到要修改的图书。");
      const copies = await db.prepare('SELECT * FROM "BookCopy" WHERE "bookId" = ? ORDER BY "code" DESC').bind(id).all();
      const allCopies = copies.results || [];
      const active = allCopies.filter((copy) => copy.isActive === 1 || copy.isActive === true);
      const borrowedCount = active.filter((copy) => copy.status === "BORROWED").length;
      if (input.stock < borrowedCount) fail(409, "STOCK_BELOW_BORROWED", `库存不能低于当前借出数量 ${borrowedCount} 本。`);
      const difference = input.stock - current.totalStock;
      const statements = [];
      if (difference < 0) {
        const removable = active.filter((copy) => copy.status === "AVAILABLE").slice(0, -difference);
        if (removable.length !== -difference) fail(409, "STOCK_CONFLICT", "可用副本数量不足，无法减少库存。");
        for (const copy of removable) statements.push(db.prepare('UPDATE "BookCopy" SET "isActive" = 0 WHERE "id" = ? AND "status" = \'AVAILABLE\'').bind(copy.id));
      } else if (difference > 0) {
        const maxCopy = allCopies.reduce((maximum, copy) => Math.max(maximum, Number(String(copy.code).split("-").at(-1)) || 0), 0);
        for (let index = 0; index < difference; index += 1) statements.push(db.prepare('INSERT INTO "BookCopy" ("code","location","bookId") VALUES (?,?,?)').bind(copyCode(id, maxCopy + index + 1), input.location, id));
      }
      const fields = ['"title" = ?', '"author" = ?', '"category" = ?', '"totalStock" = ?', '"availableStock" = ?', '"updatedAt" = ?'];
      const params = [input.title, input.author, input.category || "未分类", input.stock, current.availableStock + difference, new Date().toISOString()];
      for (const field of ["color", "mark", "summary", "description", "cover"]) {
        if (input[field] !== undefined) { fields.push(`"${field}" = ?`); params.push(input[field]); }
      }
      statements.push(db.prepare(`UPDATE "Book" SET ${fields.join(", ")} WHERE "id" = ?`).bind(...params, id));
      if (input.location !== undefined) statements.push(db.prepare('UPDATE "BookCopy" SET "location" = ? WHERE "bookId" = ? AND "isActive" = 1').bind(input.location || "书架", id));
      if (statements.length) await db.batch(statements);
      return json((await getBooks(db, { id }))[0]);
    }
    if (method === "DELETE") {
      requireAdmin(await authenticatedUser(request, db, env));
      const book = await db.prepare('SELECT "id" FROM "Book" WHERE "id" = ? AND "isActive" = 1').bind(id).first();
      if (!book) fail(404, "BOOK_NOT_FOUND", "找不到要删除的图书。");
      const history = await db.prepare('SELECT COUNT(*) AS "count" FROM "BorrowRecord" r JOIN "BookCopy" c ON c."id" = r."bookCopyId" WHERE c."bookId" = ?').bind(id).first();
      if (history.count > 0) fail(409, "BOOK_HAS_HISTORY", "这本书有借阅历史记录，不能删除，以免影响记录。");
      await db.prepare('DELETE FROM "Book" WHERE "id" = ?').bind(id).run();
      return json(null, 204);
    }
  }

  fail(404, "NOT_FOUND", `找不到接口：${method} ${url.pathname}`);
}

export default {
  async fetch(request, env) {
    if (!new URL(request.url).pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try { return await routeApi(request, env); }
    catch (error) {
      if (error instanceof ApiError) return json({ error: { code: error.code, message: error.message } }, error.status);
      console.error("Cloudflare API error", error);
      const message = String(error.message || "");
      if (message.includes("UNIQUE constraint failed")) return json({ error: { code: "DUPLICATE", message: "该数据已经存在。" } }, 409);
      if (message.includes("FOREIGN KEY constraint failed")) return json({ error: { code: "RELATED_DATA", message: "数据存在关联记录，无法删除。" } }, 409);
      return json({ error: { code: "INTERNAL_ERROR", message: "服务器暂时遇到问题，请稍后重试。" } }, 500);
    }
  },
};
