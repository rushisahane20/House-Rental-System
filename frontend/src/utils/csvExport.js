const escapeCell = (value) => {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportToCsv = (filename, columns, rows) => {
  const header = columns.map((col) => escapeCell(col.label)).join(',');
  const body = rows.map((row) =>
    columns
      .map((col) => {
        const raw =
          typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor];
        return escapeCell(raw);
      })
      .join(',')
  );

  const csvContent = `\uFEFF${[header, ...body].join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
