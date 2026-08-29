// Present for svelte-check, which is the type-check half of §5.2-I's static
// route for svelte the way vue-tsc is for vue: it checks markup as well as the
// script block, which plain tsc cannot do for a .svelte file.
//
// Only the preprocessor lives here. The compiler options each run needs differ
// — the probes want dev diagnostics on, the prerender run wants the server
// build — so those stay in the vitest configs that ask for them rather than
// becoming a default that quietly applies to all of them.
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default { preprocess: vitePreprocess() };
