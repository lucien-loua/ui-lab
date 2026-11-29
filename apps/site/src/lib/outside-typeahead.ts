// In these, a letter picks the option that starts with it.
const typeahead = '[role="listbox"], [role="menu"], [role="tree"], [role="grid"]';

// `when` for a shortcut on a letter. Text fields need no guard: ui-sdk keeps letters for them.
const outsideTypeahead = () => (document.activeElement?.closest(typeahead) ?? null) === null;

export { outsideTypeahead };
