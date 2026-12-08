import { ApiResponseWithMessageAndTemplate, CreateTemplateAPIResponse, CreateTemplateResult, ListTemplatesResult, MessageResponseWithTemplate, ParsedPagesList, TemplateAllowedHeaders, TemplateData, TemplatesListQuery, TemplateUpdateData, TemplateVersionData } from "../Common/index.js";
export type AccountTemplatesQuery = TemplatesListQuery;
export type AccountTemplateData = Partial<TemplateData> & {
    name: string;
};
export type CreateAccountTemplateAPIResponse = CreateTemplateAPIResponse<AccountTemplateAPIResponse>;
export type CreateAccountTemplateResult = CreateTemplateResult<AccountTemplate>;
export type ListAccountTemplatesResult = ListTemplatesResult<AccountTemplate>;
export type AccountTemplateVersionAPIResponse = {
    tag: string;
    template?: string;
    engine: string;
    mjml: string;
    createdAt: string;
    comment: string;
    active: boolean;
    id: string;
    headers?: TemplateAllowedHeaders;
};
export type AccountTemplateVersion = Omit<AccountTemplateVersionAPIResponse, 'createdAt'> & {
    createdAt?: Date;
};
export type AccountTemplateAPIResponse = {
    name: string;
    description?: string;
    createdAt?: string;
    createdBy?: string;
    id?: number;
    domain?: string;
    version?: AccountTemplateVersionAPIResponse;
    versions?: AccountTemplateVersionAPIResponse[];
};
export type AccountTemplate = Omit<AccountTemplateAPIResponse, 'createdAt' | 'version' | 'versions'> & {
    createdAt?: Date;
    version?: AccountTemplateVersion;
    versions?: AccountTemplateVersion[];
};
export type ListAccountTemplatesAPIResponse = {
    status: number;
    body: {
        items: AccountTemplateAPIResponse[];
        paging: {
            first: string;
            last: string;
            next: string;
            previous: string;
        };
    };
};
export type AccountTemplateUpdateData = TemplateUpdateData;
export type UpdatedAccountTemplate = {
    name: string;
    version?: {
        tag: string;
    };
};
export type UpdateTemplateAPIResponse = ApiResponseWithMessageAndTemplate<UpdatedAccountTemplate>;
export type DestroyAccountTemplateResult = MessageResponseWithTemplate<UpdatedAccountTemplate>;
export type UpdateAccountTemplateResult = MessageResponseWithTemplate<UpdatedAccountTemplate>;
export type ListAccountTemplateVersionsAPIResponse = {
    status: number;
    body: {
        template: AccountTemplateAPIResponse;
        paging: {
            first: string;
            last: string;
            next: string;
            previous: string;
        };
    };
};
export type ListAccountTemplateVersionsResult = {
    template: AccountTemplate;
    pages: ParsedPagesList;
};
export type GetAccountTemplateVersionAPIResponse = {
    status: number;
    body: {
        template: AccountTemplateAPIResponse;
    };
};
export type GetAccountTemplateVersionResult = {
    template: AccountTemplate;
};
export type CreateAccountTemplateVersionData = TemplateVersionData & {
    headers?: TemplateAllowedHeaders;
};
export type CreateAccountTemplateVersionAPIResponse = ApiResponseWithMessageAndTemplate<AccountTemplateAPIResponse>;
export type CreateAccountTemplateVersionResult = MessageResponseWithTemplate<AccountTemplate>;
export type UpdateAccountTemplateVersionData = Omit<TemplateVersionData, 'tag'> & {
    headers?: TemplateAllowedHeaders;
};
export type UpdateAccountTemplateVersionAPIResponse = ApiResponseWithMessageAndTemplate<UpdatedAccountTemplate>;
export type UpdateAccountTemplateVersionResult = MessageResponseWithTemplate<UpdatedAccountTemplate>;
export type DestroyAccountTemplateVersionAPIResponse = ApiResponseWithMessageAndTemplate<UpdatedAccountTemplate>;
export type DestroyAccountTemplateVersionResult = MessageResponseWithTemplate<UpdatedAccountTemplate>;
export type AccountTemplateCopyRequest = {
    account_id: string;
    name: string;
    domain?: string;
};
export type AccountTemplateCopyAPIRequest = {
    requests: AccountTemplateCopyRequest[];
};
export type AccountTemplateCopyAPIResponse = {
    status: number;
    body: {
        message: string;
        failed_copies: AccountTemplateCopyRequest[] | null;
        error?: string;
    };
};
export type AccountTemplateCopyResult = {
    status: number;
    message: string;
    failed_copies: AccountTemplateCopyRequest[] | null;
    error?: string;
};
export type CopyAccountTemplateVersionQuery = {
    comment?: string;
};
export type CopyAccountTemplateVersionAPIResponse = {
    status: number;
    body: {
        message: string;
        version: AccountTemplateVersionAPIResponse;
    };
};
export type CopiedAccountTemplateVersionResult = {
    status: number;
    message: string;
    version: AccountTemplateVersion;
};
