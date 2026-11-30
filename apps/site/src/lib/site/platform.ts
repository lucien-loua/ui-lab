const platformScript = `if(/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent))document.documentElement.dataset.apple="";if("modelContext" in document)document.documentElement.dataset.webmcp=""`;

export { platformScript };
