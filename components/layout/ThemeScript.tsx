// Inlined before hydration to set the theme class with no flash of wrong theme.
export function ThemeScript() {
  const code = `(function(){try{var t=localStorage.getItem('findash-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
