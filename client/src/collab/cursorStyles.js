const COLORS = ['#e06c75', '#61afef', '#98c379', '#c678dd', '#d19a66', '#56b6c2'];

// y-monaco adds per-client class names; we supply the color and name label.
export function bindCursorStyles(awareness) {
  const style = document.createElement('style');
  document.head.appendChild(style);

  const render = () => {
    style.textContent = [...awareness.getStates()]
      .filter(([id]) => id !== awareness.clientID)
      .map(([id, state]) => {
        const color = COLORS[id % COLORS.length];
        const name = JSON.stringify(String(state.user?.name ?? 'Guest'));
        return `
          .yRemoteSelection-${id} { background-color: ${color}55; }
          .yRemoteSelectionHead-${id} { border-color: ${color}; }
          .yRemoteSelectionHead-${id}::after { content: ${name}; background: ${color}; }`;
      })
      .join('\n');
  };

  awareness.on('change', render);
  render();

  return () => {
    awareness.off('change', render);
    style.remove();
  };
}