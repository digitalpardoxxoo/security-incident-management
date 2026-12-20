export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#090d14",
        panel: "#101721",
        line: "#202a38",
        cyan: "#35c6b7",
      },
      boxShadow: { panel: "0 10px 30px rgba(0,0,0,.18)" },
    },
  },
  plugins: [],
};
