const platformScript = `if(/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent))document.documentElement.dataset.apple=""`;

export { platformScript };
