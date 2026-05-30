// Allow side-effect and module CSS imports used by the web target / template.
declare module '*.css';
declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
