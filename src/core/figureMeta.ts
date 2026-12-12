// 学术文献原图元数据与版权许可校验纯函数（供 FigurePlate 组件与 node --test 单测共用）。

export type SourceLicense =
  | 'public-domain'
  | 'cc0'
  | 'cc-by'
  | 'cc-by-sa'
  | 'apache-2.0'
  | 'mit'
  | 'licensed-stock'
  | 'fair-use';

export type FigureSource = {
  id: string;
  /** 相对于 videos/<episodeId>/model/refs/ 的文件名 */
  file: string;
  /** 论文风格图号，如 "Fig. 1"、"Die Shot"、"Patent FIG. 3" */
  figLabel: string;
  /** 面向观众的简明图题 */
  title: string;
  /** 权威来源出处，如 "NVIDIA CUDA C++ Programming Guide (Ch. 1)" */
  citation: string;
  /** 作者或机构署名（CC-BY / CC-BY-SA 必填） */
  author?: string;
  license: SourceLicense;
  /** 可选细化许可说明，如 "CC BY-SA 4.0"、"Public Domain · USPTO" */
  licenseDetail?: string;
  /** 一手原始页面或文件 URL */
  url: string;
};

export const VALID_LICENSES: readonly SourceLicense[] = [
  'public-domain',
  'cc0',
  'cc-by',
  'cc-by-sa',
  'apache-2.0',
  'mit',
  'licensed-stock',
  'fair-use',
];

const DEFAULT_LICENSE_BADGE: Record<SourceLicense, string> = {
  'public-domain': 'Public Domain',
  cc0: 'CC0',
  'cc-by': 'CC BY 4.0',
  'cc-by-sa': 'CC BY-SA',
  'apache-2.0': 'Apache-2.0',
  mit: 'MIT',
  'licensed-stock': 'Stock License',
  'fair-use': 'Academic Ref',
};

export const isGreenLightLicense = (license: SourceLicense): boolean =>
  license !== 'fair-use';

export const formatLicenseBadge = (source: FigureSource): string =>
  source.licenseDetail?.trim() || DEFAULT_LICENSE_BADGE[source.license];

export const formatAttributionLine = (source: FigureSource): string => {
  const parts = [source.citation.trim()];
  if (source.author?.trim()) {
    parts.push(`© ${source.author.trim()}`);
  }
  return parts.join(' · ');
};

export const resolveRefAssetPath = (episodeId: string, file: string): string =>
  `${episodeId}/model/refs/${file.replace(/^\/+/, '')}`;

export const validateFigureSources = (sources: readonly FigureSource[]): string[] => {
  const errors: string[] = [];
  const seen = new Set<string>();

  for (const s of sources) {
    if (!s.id?.trim()) errors.push('Missing source id');
    if (seen.has(s.id)) errors.push(`Duplicate source id: ${s.id}`);
    seen.add(s.id);

    if (!s.file?.trim() || s.file.includes('..')) {
      errors.push(`Invalid ref file path for ${s.id}: ${s.file}`);
    }
    if (!s.citation?.trim()) errors.push(`Missing citation for ${s.id}`);
    if (!s.url?.trim() || !/^https?:\/\//.test(s.url)) {
      errors.push(`Invalid source URL for ${s.id}: ${s.url}`);
    }
    if (!VALID_LICENSES.includes(s.license)) {
      errors.push(`Unsupported license for ${s.id}: ${String(s.license)}`);
    }
    if ((s.license === 'cc-by' || s.license === 'cc-by-sa') && !s.author?.trim()) {
      errors.push(`License ${s.license} requires explicit author attribution for ${s.id}`);
    }
  }
  return errors;
};
