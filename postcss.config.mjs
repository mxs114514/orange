// 仅启用 Tailwind 的 PostCSS 插件，样式编译由 Next 构建流程接管。
export default {
  plugins: {
    "@tailwindcss/postcss": {}
  }
};
