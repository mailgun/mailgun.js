import { YesNo } from '../../Enums/index.js';
import { IDomainTemplate } from '../../Interfaces/Domains/index.js';
import { PagesList, ParsedPagesList } from '../Common/index.js';
import { CreateTemplateAPIResponse, CreateTemplateResult, ListTemplatesResult, TemplateAllowedHeaders, TemplateData, TemplatesListQuery, TemplateUpdateData, TemplateVersionData } from '../Common/Templates.js';

export type DomainTemplateAllowedHeaders = TemplateAllowedHeaders;

/* eslint-disable camelcase */
export type DomainTemplateData = TemplateData & {
    engine?: string;
    headers?: DomainTemplateAllowedHeaders;
}

export type DomainTemplateVersionData = TemplateVersionData & {
    engine?: string;
    headers?: DomainTemplateAllowedHeaders;
}

export type DomainTemplateUpdateData = TemplateUpdateData;

export type DomainTemplateUpdateVersionData = {
    template?: string;
    comment?: string;
    active?: YesNo;
    headers?: DomainTemplateAllowedHeaders;
}

export type DomainTemplatesQuery = TemplatesListQuery;

export type ShortTemplateVersion = {
    tag: string;
    engine: string;
    mjml: string;
    createdAt: string | Date;
    comment: string;
    active: boolean;
    id: string;
}

export type TemplateVersion = ShortTemplateVersion & {
    template: string;
    headers?: DomainTemplateAllowedHeaders;
}

export type CreateDomainTemplateAPIResponse = CreateTemplateAPIResponse<IDomainTemplate>;

export type ListDomainTemplatesAPIResponse = {
    status: number;
    body: {
        items: IDomainTemplate[];
        paging: {
            first: string;
            last: string;
            next: string;
            previous: string;
        };
    };
}

export type ListDomainTemplatesResult = ListTemplatesResult<IDomainTemplate>;

export type GetDomainTemplateAPIResponse = {
    status: number;
    body: {
        template: IDomainTemplate;
    };
}

export type UpdateOrDeleteDomainTemplateAPIResponse = {
    status: number;
    body: {
        message: string;
        template: {
            name: string
        }
    };
}

export type UpdateOrDeleteDomainTemplateResult = {
    status: number;
    message: string;
    templateName?: string;
}

export type NotificationAPIResponse = {
    status: number;
    body: {
        message: string;
    };
}

export type NotificationResult = {
    status: number;
    message: string;
}

export type CreateDomainTemplateVersionAPIResponse = {
    status: number;
    body: {
        message: string;
        template: IDomainTemplate;
    };
}

export type CreateDomainTemplateVersionResult = CreateTemplateResult<IDomainTemplate>

export type MutateDomainTemplateVersionAPIResponse = {
    status: number;
    body: {
        message: string;
        template: {
            name: string;
            version: {
                tag: string;
            }
        };
    };
}

export type MutateDomainTemplateVersionResult = {
    status: number;
    message: string;
    templateName: string;
    templateVersion: {
        tag: string;
    }
}

export type ListDomainTemplateVersionsAPIResponse = {
    status: number;
    body: {
        template: {
            name: string;
            description: string;
            createdAt: string;
            createdBy: string;
            id: string;
            versions: ShortTemplateVersion[]
        }
        paging: PagesList;
    };
}

export type ListDomainTemplateVersionsResult = {
    template: IDomainTemplate;
    pages: ParsedPagesList;
}
