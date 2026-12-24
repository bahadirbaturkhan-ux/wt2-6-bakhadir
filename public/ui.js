document.querySelector('[data-confirm]')?.addEventListener('submit', event => {
  if (!window.confirm(event.currentTarget.dataset.confirm)) event.preventDefault();
});
const start = document.querySelector('#startDate');
start?.addEventListener('input', () => { document.querySelector('#endDate').min = start.value; });
