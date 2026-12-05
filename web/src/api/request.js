import axios from "axios";

// 后端接入后，可在这里统一配置 API 地址、超时和请求拦截器。
// 当前页面使用本地数据层，不会向尚未实现的服务器发送请求。
const request = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

export default request;
