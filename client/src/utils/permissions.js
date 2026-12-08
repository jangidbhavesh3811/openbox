// Same three levels as the backend. Each level includes the ones before it.
export const PERMISSIONS = [
  { value: 'view', label: 'Can view' },
  { value: 'download', label: 'Can download' },
  { value: 'edit', label: 'Can edit' },
];

export const permissionLabel = (value) => PERMISSIONS.find((p) => p.value === value)?.label ?? value;
export const canDownload = (value) => value === 'download' || value === 'edit';
export const canEdit = (value) => value === 'edit';
