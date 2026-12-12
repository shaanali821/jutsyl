import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "curriculum", test: /courses\.json/ },
            { name: "exams", test: /papers\.json/ },
          ],
        },
      },
    },
  },
});
