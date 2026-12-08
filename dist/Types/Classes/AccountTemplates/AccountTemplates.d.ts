import Request from '../common/Request.js';
import NavigationThruPages from '../common/NavigationThruPages.js';
import { IAccountTemplatesClient } from '../../Interfaces/index.js';
import { AccountTemplate, AccountTemplateCopyRequest, AccountTemplateCopyResult, AccountTemplateData, AccountTemplatesQuery, AccountTemplateUpdateData, CopiedAccountTemplateVersionResult, CopyAccountTemplateVersionQuery, CreateAccountTemplateResult, CreateAccountTemplateVersionData, CreateAccountTemplateVersionResult, DestroyAccountTemplateResult, DestroyAccountTemplateVersionResult, GetAccountTemplateVersionResult, ListAccountTemplatesAPIResponse, ListAccountTemplatesResult, ListAccountTemplateVersionsResult, MessageResponseWithStatus, TemplateQuery, UpdateAccountTemplateResult, UpdateAccountTemplateVersionData, UpdateAccountTemplateVersionResult } from '../../Types/index.js';
export default class AccountTemplatesClient extends NavigationThruPages<ListAccountTemplatesResult> implements IAccountTemplatesClient {
    baseRoute: string;
    request: Request;
    constructor(request: Request);
    private createTemplateObject;
    private createVersionObject;
    private parseCreationVersionResponse;
    private parseTemplateVersionResponse;
    protected parseList(response: ListAccountTemplatesAPIResponse): ListAccountTemplatesResult;
    private parseListTemplateVersions;
    private prepareData;
    list(query?: AccountTemplatesQuery): Promise<ListAccountTemplatesResult>;
    /** Get an account-level template */
    get(templateName: string, query?: TemplateQuery): Promise<AccountTemplate>;
    /** Store a new account-level template that is available across all domains for the account. */
    create(data: AccountTemplateData): Promise<CreateAccountTemplateResult>;
    /** Update the description of an account-level template. */
    update(templateName: string, data: AccountTemplateUpdateData): Promise<UpdateAccountTemplateResult>;
    /** Delete the account-level template specified in the url */
    destroy(templateName: string): Promise<DestroyAccountTemplateResult>;
    /** Delete all account-level templates */
    destroyAll(): Promise<MessageResponseWithStatus>;
    /** Returns a paginated list of versions for an account-level template. */
    listVersions(templateName: string, query?: AccountTemplatesQuery): Promise<ListAccountTemplateVersionsResult>;
    /** Retrieve the information and content of the specified version of an account-level template. */
    getVersion(templateName: string, versionName: string): Promise<GetAccountTemplateVersionResult>;
    /**
     * Adds a new version to an account-level template.
     * If the template doesn't contain any other versions, the first version becomes active.
    */
    createVersion(templateName: string, versionData: CreateAccountTemplateVersionData): Promise<CreateAccountTemplateVersionResult>;
    /**
     * Update information or content of the specific version of an account-level template.
     */
    updateVersion(templateName: string, versionName: string, versionData: UpdateAccountTemplateVersionData): Promise<UpdateAccountTemplateVersionResult>;
    /**
     * Delete a specific version of an account-level template.
     */
    destroyVersion(templateName: string, versionName: string): Promise<DestroyAccountTemplateVersionResult>;
    /**
     * Copies an existing template into new templates with the provided names and account IDs.
     */
    copyTemplate(templateName: string, copyRequests: AccountTemplateCopyRequest[]): Promise<AccountTemplateCopyResult>;
    /**
     * Copies an existing version of an account-level template into a new version with the provided name.
    */
    copyTemplateVersion(templateName: string, versionName: string, newVersionName: string, query?: CopyAccountTemplateVersionQuery): Promise<CopiedAccountTemplateVersionResult>;
    /**
     * Renames the specified account level template
    */
    renameTemplate(templateName: string, newTemplateName: string): Promise<UpdateAccountTemplateResult>;
}
