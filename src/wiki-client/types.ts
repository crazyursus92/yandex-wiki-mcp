export interface WikiClientConfig {
  token?: string;
  iamToken?: string;
  orgId?: string;
  cloudOrgId?: string;
  baseUrl?: string;
}

// --- Pages ---

export interface PageDetails {
  id: number;
  slug: string;
  title: string;
  page_type: 'page' | 'grid' | 'cloud_page' | 'wysiwyg' | 'template';
  attributes?: PageAttributes;
  breadcrumbs?: Breadcrumb[];
  content?: string | CloudPageContent | LegacyGrid;
  redirect?: Redirect;
}

export interface PageAttributes {
  created_at: string;
  modified_at: string;
  lang: string;
  is_readonly: boolean;
  comments_count: number;
  comments_enabled: boolean;
  keywords: string[];
  is_collaborative: boolean;
  is_draft: boolean;
}

export interface Breadcrumb {
  id: number;
  title: string;
  slug: string;
  page_exists: boolean;
}

export interface CloudPageContent {
  embed: { iframe_src: string; edit_src: string };
  acl_management: string;
  type: string;
  filename: string;
  error?: string;
}

export interface LegacyGrid {
  rows: any[][];
  structure: any;
  version: string;
}

export interface Redirect {
  page_id: number;
  redirect_target: PageDetails;
}

export interface CreatePageParams {
  page_type: 'page' | 'grid' | 'cloud_page' | 'wysiwyg' | 'template';
  title: string;
  slug: string;
  content?: string;
  grid_format?: 'yfm' | 'wom' | 'plain';
}

export interface UpdatePageParams {
  title: string;
  content?: string;
}

export interface AppendContentParams {
  content: string;
  body?: { location: 'top' | 'bottom' };
  section?: { id: number; location: 'top' | 'bottom' };
  anchor?: { name: string; fallback?: boolean; regex?: boolean };
}

export interface ClonePageParams {
  target: string;
  title?: string;
  subscribe_me?: boolean;
}

export interface OperationResult {
  operation: { type: string; id: string };
  dry_run: boolean;
  status_url: string;
}

export interface DeletePageResult {
  recovery_token: string;
}

// --- Page Resources ---

export interface PageResource {
  type: 'attachment' | 'grid' | 'sharepoint_resource';
  item: AttachmentItem | GridItem | SharepointItem;
}

export interface AttachmentItem {
  id: string;
  name: string;
  download_url: string;
  size: string;
  description: string;
  mimetype: string;
  created_at: string;
  has_preview: boolean;
  user: UserSchema;
}

export interface GridItem {
  id: string;
  title: string;
  created_at: string;
}

export interface SharepointItem {
  id: string;
  title: string;
  doctype: 'docx' | 'pptx' | 'xlsx';
  created_at: string;
}

export interface UserSchema {
  id: number;
  username: string;
  display_name: string;
  is_dismissed: boolean;
  identity: { uid: string; cloud_uid: string };
}

export interface PaginatedResponse<T> {
  results: T[];
  next_cursor?: string;
  prev_cursor?: string;
  has_next?: boolean;
  page_id?: number;
}

// --- Dynamic Tables (Grids) ---

export interface GridDetails {
  id: string;
  created_at: string;
  title: string;
  page: { id?: number; slug?: string };
  structure: GridStructure;
  rich_text_format: 'yfm' | 'wom' | 'plain' | null;
  rows: GridRow[];
  revision: string;
  attributes?: GridAttributes;
  user_permissions?: any[];
  template_id?: number;
}

export interface GridStructure {
  columns: GridColumn[];
  default_sort: any[];
}

export interface GridColumn {
  id: string;
  slug: string;
  title: string;
  type: 'string' | 'number' | 'date' | 'select' | 'staff' | 'checkbox' | 'ticket' | 'ticket_field';
  required: boolean;
  width?: number;
  width_units?: '%' | 'px';
  color?: string;
  pinned?: 'left' | 'right';
  description?: string;
  format?: 'yfm' | 'wom' | 'plain';
  multiple?: boolean;
  mark_rows?: boolean;
  select_options?: string[];
  ticket_field?: string;
}

export interface GridRow {
  id: string;
  row: any[];
  pinned: boolean;
  color?: string;
}

export interface GridAttributes {
  created_at: string;
  modified_at: string;
}

export interface CreateGridParams {
  page: { id?: number; slug?: string };
  title: string;
}

export interface AddRowsParams {
  rows: Record<string, any>[];
  revision?: string;
  position?: number;
  after_row_id?: string;
}

export interface RemoveRowsParams {
  row_ids: string[];
  revision?: string;
}

export interface AddColumnsParams {
  columns: NewColumn[];
  revision: string;
  position?: number;
}

export interface NewColumn {
  title: string;
  type: 'string' | 'number' | 'date' | 'select' | 'staff' | 'checkbox' | 'ticket' | 'ticket_field';
  slug: string;
  required: boolean;
  id?: string;
  width?: number;
  width_units?: '%' | 'px';
  color?: string;
  pinned?: 'left' | 'right';
  description?: string;
  format?: 'yfm' | 'wom' | 'plain';
  multiple?: boolean;
  mark_rows?: boolean;
  select_options?: string[];
  ticket_field?: string;
}

export interface RemoveColumnsParams {
  column_slugs: string[];
  revision?: string;
}

export interface UpdateCellsParams {
  cells: { row_id: number; column_slug: string; value?: any }[];
  revision?: string;
}

export interface MoveRowsParams {
  row_id: string;
  after_row_id?: string;
  position?: number;
  revision?: string;
  rows_count?: number;
}

export interface MoveColumnsParams {
  column_slug: string;
  position: number;
  columns_count?: number;
  revision?: string;
}

export interface CloneGridParams {
  target: string;
  title?: string;
  with_data?: boolean;
}

export interface RevisionResult {
  revision: string;
}

export interface AddRowsResult {
  revision: string;
  results: GridRow[];
}

export interface UpdateCellsResult {
  revision: string;
  cells: { row_id: string; column_slug: string; value: any }[];
}
