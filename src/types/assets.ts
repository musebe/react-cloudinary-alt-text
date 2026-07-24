export interface LibraryAsset {
  assetId: string
  publicId: string
  displayName: string
  format: string
  width: number
  height: number
  bytes: number
  createdAt: string
  secureUrl: string
  folder: string
  tags: string[]
  alt: string | null
}

export interface AssetLibraryResponse {
  assets: LibraryAsset[]
  folder: string
  total: number
  deletionRequiresToken: boolean
}

export interface StoredAssetMetadata {
  publicId: string
  alt: string | null
  tags: string[]
}
