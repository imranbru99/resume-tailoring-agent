export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  headline: string;
  notifyOnDraft: boolean;
  role: AppRole;
  permissions: string[];
};

export type PageQuery = Record<string, string | string[] | undefined>;

export type LineBullet = {
  id: string;
  employer: string;
  roleTitle: string;
  text: string;
  sortOrder: number;
};

export type OrderedBullet = LineBullet & {
  matched: string[];
};

export type LineResult = {
  ordered: OrderedBullet[];
  found: string[];
  missed: string[];
  foundCount: number;
  phraseCount: number;
  score: number;
  body: string;
  sentence: string;
};
