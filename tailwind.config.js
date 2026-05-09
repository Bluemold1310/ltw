/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./app/views/**/*.php", "./public/**/*.php"],
    theme: {
        extend: {
            colors: {
                bloomy: {
                    pink: {
                        50: "#fff5f7",
                        100: "#ffe4ec",
                        200: "#ffc2d1",
                        300: "#ff9bb5",
                        400: "#ff6f98",
                        500: "#ff4d7e",
                        600: "#e6396f",
                        700: "#c2255c",
                        800: "#9f1c4a",
                        900: "#7a1538",
                    },
                    white: "#ffffff",
                    background: "#fff7fa",
                    border: "#ffd6e2",
                    text: "#4a2c35",
                },
            },
        },
    },
    plugins: [],
};
