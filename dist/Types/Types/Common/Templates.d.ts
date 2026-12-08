import { YesNo } from "../../Enums/index.js";
import { ParsedPagesList } from "../index.js";
export type TemplateAllowedHeaders = {
    From?: string;
    'Reply-To'?: string;
    Subject?: string;
};
export type TemplateQuery = {
    active: YesNo;
};
export type TemplateData = {
    name: string;
    description: string;
    template: string;
    tag?: string;
    comment?: string;
    createdBy?: string;
    headers?: TemplateAllowedHeaders;
};
export type TemplatesListQuery = {
    /** 'page' (optionally 'p') params from previous response's 'paging' object.
     * Value must be stringified as query params. Ex: '?page=first','?page=next&p=name-of-last-item'
     .... */
    page?: `?${string}`;
    /** Number of records to retrieve. Default value is 10. */
    limit?: number;
};
export type CreateTemplateAPIResponse<TemplateType> = {
    status: number;
    body: {
        message: string;
        template: TemplateType;
    };
};
export type CreateTemplateResult<TemplateType> = {
    status: number;
    message: string;
    template: TemplateType;
};
export type ListTemplatesResult<TemplateType> = {
    items: TemplateType[];
    pages: ParsedPagesList;
    status: number;
};
export type TemplateUpdateData = {
    description: string;
};
export type TemplateVersionData = {
    template: string;
    tag: string;
    comment?: string;
    active?: YesNo;
};
export type MessageResponseWithTemplate<TemplateType> = {
    status: number;
    message: string;
    template: TemplateType;
};
export type ApiResponseWithMessageAndTemplate<TemplateType> = {
    status: number;
    body: {
        message: string;
        template: TemplateType;
    };
};
