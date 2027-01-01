import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Os arquivos de teste usam o mesmo banco: juntos, um apagaria os dados do outro.
  test: { fileParallelism: false },
});
