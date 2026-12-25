import { defineConfig } from 'vite';

// The pages are the plain files in public/; index.html only opens the shared map. A relative base runs from any HTTPS path.
export default defineConfig({ base: './' });
