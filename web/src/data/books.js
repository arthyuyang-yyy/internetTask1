import { reactive } from "vue";

// 目录页和详情页共享同一份响应式演示数据，借还后两处状态会一起更新。
export const books = reactive([
  {
    id: 1,
    title: "人类简史",
    author: "尤瓦尔·赫拉利",
    category: "社科",
    color: "sand",
    mark: "YUVAL NOAH HARARI",
    summary: "从认知革命、农业革命到科学革命，重新观察人类如何走到今天。",
    description:
      "这本书以宏观的历史视角梳理人类社会的发展，讨论合作、制度、信仰与技术如何改变人类生活。适合希望从更大尺度理解历史与社会的读者。",
    copies: [
      { code: "BK-001-01", location: "A架·社科区", status: "available" },
      { code: "BK-001-02", location: "A架·社科区", status: "available" },
      { code: "BK-001-03", location: "A架·社科区", status: "borrowed" },
    ],
  },
  {
    id: 2,
    title: "你当像鸟飞往你的山",
    author: "塔拉·韦斯特弗",
    category: "文学",
    color: "blue",
    mark: "EDUCATED",
    summary: "一段关于成长、教育与寻找自我的真实经历。",
    description:
      "作者回忆自己从偏远山地家庭走向大学课堂的经历，也记录了教育如何拓展一个人的选择。书中涉及家庭关系、个人记忆与自我认同。",
    copies: [
      { code: "BK-002-01", location: "B架·文学区", status: "available" },
      { code: "BK-002-02", location: "B架·文学区", status: "borrowed" },
    ],
  },
  {
    id: 3,
    title: "也许你该找个人聊聊",
    author: "洛莉·戈特利布",
    category: "心理",
    color: "green",
    mark: "MAYBE YOU SHOULD TALK TO SOMEONE",
    summary: "心理治疗师从咨询室内外的故事出发，谈理解自己与他人。",
    description:
      "作者同时以心理治疗师和来访者的身份讲述咨询经历。书中通过多个具体故事，呈现人们如何面对失落、关系变化与生活转折。",
    copies: [
      { code: "BK-003-01", location: "C架·心理区", status: "borrowed" },
      { code: "BK-003-02", location: "C架·心理区", status: "borrowed" },
    ],
  },
  {
    id: 4,
    title: "程序是怎样跑起来的",
    author: "矢泽久雄",
    category: "计算机",
    color: "coral",
    mark: "HOW COMPUTERS WORK",
    summary: "从计算机内部结构出发，逐步解释程序执行时发生的事情。",
    description:
      "本书用循序渐进的方式介绍计算机如何表示数据、执行指令以及运行程序。适合刚接触计算机基础知识的读者作为入门读物。",
    copies: [
      { code: "BK-004-01", location: "D架·计算机区", status: "available" },
      { code: "BK-004-02", location: "D架·计算机区", status: "available" },
      { code: "BK-004-03", location: "D架·计算机区", status: "available" },
      { code: "BK-004-04", location: "D架·计算机区", status: "borrowed" },
    ],
  },
]);

// 所有页面共用同一份借阅记录，避免每个页面各自初始化库存。
export const loans = reactive([]);

// 初始演示数据里已有借出的副本，为它们补上可归还的演示记录。
const initialBorrowedAt = new Date().toISOString();
books.forEach((book) => {
  book.copies
    .filter((copy) => copy.status === "borrowed")
    .forEach((copy) => {
      loans.push({
        id: `initial-${copy.code}`,
        bookId: book.id,
        copyCode: copy.code,
        borrowedAt: initialBorrowedAt,
        returnedAt: null,
      });
    });
});

const STORAGE_KEY = "class-shared-library-v1";
const copyStatuses = ["available", "borrowed"];

function isValidLibraryData(value) {
  return (
    value &&
    Array.isArray(value.books) &&
    Array.isArray(value.loans) &&
    value.books.every(
      (book) =>
        Number.isInteger(book.id) &&
        typeof book.title === "string" &&
        Array.isArray(book.copies) &&
        book.copies.every(
          (copy) => typeof copy.code === "string" && copyStatuses.includes(copy.status),
        ),
    ) &&
    value.loans.every(
      (loan) =>
        typeof loan.id === "string" &&
        Number.isInteger(loan.bookId) &&
        typeof loan.copyCode === "string" &&
        typeof loan.borrowedAt === "string" &&
        (loan.returnedAt === null || typeof loan.returnedAt === "string"),
    )
  );
}

// App.vue 在页面挂载后调用本函数；只读取本项目自己的 localStorage 键。
export function restoreLibrary() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    const parsed = JSON.parse(saved);
    if (!isValidLibraryData(parsed)) {
      console.warn("本地书架数据格式不正确，已继续使用初始数据。");
      return;
    }

    books.splice(0, books.length, ...parsed.books);
    loans.splice(0, loans.length, ...parsed.loans);
  } catch (error) {
    console.warn("读取本地书架数据失败，已继续使用初始数据。", error);
  }
}

export function saveLibrary() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ books, loans }));
  } catch (error) {
    console.warn("保存本地书架数据失败。", error);
  }
}

export function getAvailableCount(book) {
  return book.copies.filter((copy) => copy.status === "available").length;
}

export function getBorrowedCount(book) {
  return book.copies.filter((copy) => copy.status === "borrowed").length;
}

export function borrowCopy(book, copyCode) {
  const copy = book.copies.find((item) => item.code === copyCode);

  // 防止副本不存在或已经借出时重复登记。
  if (!copy || copy.status !== "available") return false;

  copy.status = "borrowed";
  loans.unshift({
    id: `${Date.now()}-${copyCode}-${loans.length}`,
    bookId: book.id,
    copyCode,
    borrowedAt: new Date().toISOString(),
    returnedAt: null,
  });
  return true;
}

export function returnCopy(book, copyCode) {
  const copy = book.copies.find((item) => item.code === copyCode);

  // 只有借出中的副本才能归还。
  if (!copy || copy.status !== "borrowed") return false;

  const activeLoan = loans.find(
    (loan) => loan.bookId === book.id && loan.copyCode === copyCode && !loan.returnedAt,
  );
  if (!activeLoan) return false;

  copy.status = "available";
  activeLoan.returnedAt = new Date().toISOString();
  return true;
}
