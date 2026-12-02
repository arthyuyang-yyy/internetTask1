import pluginVue from "eslint-plugin-vue";

export default [
  // 忽略之前 Next.js 留下的构建缓存和 Vite 生成的发布文件。
  { ignores: [".next/**", "dist/**"] },
  ...pluginVue.configs["flat/recommended"],
];
