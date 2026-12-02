import {
  AccountTemplate,
  AccountTemplateCopyRequest,
  AccountTemplateCopyResult,
  AccountTemplateData,
  AccountTemplatesQuery,
  AccountTemplateUpdateData,
  CopiedAccountTemplateVersionResult,
  CopyAccountTemplateVersionQuery,
  CreateAccountTemplateResult,
  CreateAccountTemplateVersionData,
  CreateAccountTemplateVersionResult,
  DestroyAccountTemplateResult,
  DestroyAccountTemplateVersionResult,
  GetAccountTemplateVersionResult,
  ListAccountTemplatesResult,
  ListAccountTemplateVersionsResult,
  MessageResponseWithStatus,
  TemplateQuery,
  UpdateAccountTemplateResult,
  UpdateAccountTemplateVersionData,
  UpdateAccountTemplateVersionResult
} from '../../Types/index.js';

export interface IAccountTemplatesClient {
  list(query?: AccountTemplatesQuery): Promise<ListAccountTemplatesResult>
  create(data: AccountTemplateData): Promise<CreateAccountTemplateResult>
  destroyAll(): Promise<MessageResponseWithStatus>
  get(templateName: string, query?: TemplateQuery): Promise<AccountTemplate>
  update(templateName: string, data: AccountTemplateUpdateData): Promise<UpdateAccountTemplateResult>
  destroy(templateName: string): Promise<DestroyAccountTemplateResult>
  listVersions(templateName: string, query?: AccountTemplatesQuery): Promise<ListAccountTemplateVersionsResult>
  getVersion(templateName: string, versionName: string): Promise<GetAccountTemplateVersionResult>
  createVersion(templateName: string, versionData: CreateAccountTemplateVersionData): Promise<CreateAccountTemplateVersionResult>
  updateVersion(
    templateName: string,
    versionName: string,
    versionData: UpdateAccountTemplateVersionData
  ): Promise<UpdateAccountTemplateVersionResult>
  destroyVersion(templateName: string, versionName: string): Promise<DestroyAccountTemplateVersionResult>
  copyTemplate(templateName: string, copyRequests: AccountTemplateCopyRequest[]): Promise<AccountTemplateCopyResult>
  copyTemplateVersion(
    templateName: string,
    versionName: string,
    newVersionName: string,
    query?: CopyAccountTemplateVersionQuery
  ): Promise<CopiedAccountTemplateVersionResult>
  renameTemplate(templateName: string, newTemplateName: string): Promise<UpdateAccountTemplateResult>
}
