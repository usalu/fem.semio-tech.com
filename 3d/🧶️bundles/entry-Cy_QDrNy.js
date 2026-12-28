/** 🔁️ Stands at an address of the site delivered before this one. Within GitHub Pages' ten minutes a returning browser still runs that page from its cache: the first file it asks the network for reloads it, once, into this site. */
if (globalThis.sessionStorage && !sessionStorage.getItem("semio.site.moved")) {
  sessionStorage.setItem("semio.site.moved", "1");
  location.reload();
}
