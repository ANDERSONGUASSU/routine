export type AppCatalogEntry = {
  packageName: string;
  label: string;
  isSystem: boolean;
};

export type AppCatalog = {
  listApps(): Promise<AppCatalogEntry[]>;
  iconBase64(packageName: string): Promise<string | null>;
};
