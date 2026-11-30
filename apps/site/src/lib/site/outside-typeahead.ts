const typeahead = '[role="listbox"], [role="menu"], [role="tree"], [role="grid"]';

const outsideTypeahead = () => (document.activeElement?.closest(typeahead) ?? null) === null;

export { outsideTypeahead };
