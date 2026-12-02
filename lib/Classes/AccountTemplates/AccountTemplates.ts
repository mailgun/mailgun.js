import urljoin from 'url-join';
import Request from '../common/Request.js';

import NavigationThruPages from '../common/NavigationThruPages.js';
import { IAccountTemplatesClient } from '../../Interfaces/index.js';

import {
  AccountTemplate,
  AccountTemplateAPIResponse,
  AccountTemplateCopyAPIResponse,
  AccountTemplateCopyRequest,
  AccountTemplateCopyResult,
  AccountTemplateData,
  AccountTemplatesQuery, AccountTemplateUpdateData,
  AccountTemplateVersion,
  AccountTemplateVersionAPIResponse,
  CopiedAccountTemplateVersionResult,
  CopyAccountTemplateVersionAPIResponse,
  CopyAccountTemplateVersionQuery,
  CreateAccountTemplateResult,
  CreateAccountTemplateVersionAPIResponse,
  CreateAccountTemplateVersionData,
  CreateAccountTemplateVersionResult,
  DestroyAccountTemplateResult,
  DestroyAccountTemplateVersionAPIResponse,
  DestroyAccountTemplateVersionResult,
  GetAccountTemplateVersionAPIResponse,
  GetAccountTemplateVersionResult,
  ListAccountTemplatesAPIResponse,
  ListAccountTemplatesResult,
  ListAccountTemplateVersionsAPIResponse,
  ListAccountTemplateVersionsResult,
  MessageResponseWithStatus,
  TemplateAllowedHeaders,
  TemplateQuery,
  UpdateAccountTemplateResult,
  UpdateAccountTemplateVersionAPIResponse,
  UpdateAccountTemplateVersionData,
  UpdateAccountTemplateVersionResult,
  UpdateTemplateAPIResponse
} from '../../Types/index.js';

export default class AccountTemplatesClient
  extends NavigationThruPages<ListAccountTemplatesResult>
  implements IAccountTemplatesClient {
  baseRoute: string;
  request: Request;

  constructor(request: Request) {
    super(request);
    this.request = request;
    this.baseRoute = '/v4/templates';
  }

  private createTemplateObject(data: AccountTemplateAPIResponse): AccountTemplate {
    return {
      ...data,
      createdAt: data.createdAt ? new Date(data.createdAt) : undefined,
      version: data.version ? this.createVersionObject(data.version) : undefined,
      versions: data.versions ? data.versions.map((version) => this.createVersionObject(version)) : undefined
    }
  }

  private createVersionObject(data: AccountTemplateVersionAPIResponse): AccountTemplateVersion {
    return {
      ...data,
      createdAt: data.createdAt ? new Date(data.createdAt) : undefined
    }
  }

  private parseCreationVersionResponse(
    data: CreateAccountTemplateVersionAPIResponse
  ): CreateAccountTemplateVersionResult {
    const result: CreateAccountTemplateVersionResult = {} as CreateAccountTemplateVersionResult;
    result.status = data.status;
    result.message = data.body.message;
    if (data.body && data.body.template) {
      result.template = this.createTemplateObject(data.body.template);
    }
    return result;
  }

  private parseTemplateVersionResponse(
    data: UpdateAccountTemplateVersionAPIResponse
  ): UpdateAccountTemplateVersionResult {
    const result: UpdateAccountTemplateVersionResult = {} as UpdateAccountTemplateVersionResult;
    result.status = data.status;
    result.message = data.body.message;
    if (data.body.template) {
      result.template = {
        name: data.body?.template?.name,
        version: data.body?.template?.version
      }
    }
    return result;
  }

  protected parseList(response: ListAccountTemplatesAPIResponse): ListAccountTemplatesResult {
    const data = {} as ListAccountTemplatesResult;

    data.items = response.body.items.map((templateData: AccountTemplateAPIResponse) => this.createTemplateObject(templateData));

    data.pages = this.parsePageLinks(response, '?', 'p');
    data.status = response.status;

    return data;
  }

  private parseListTemplateVersions(
    response: ListAccountTemplateVersionsAPIResponse
  ): ListAccountTemplateVersionsResult {
    const data = {} as ListAccountTemplateVersionsResult;

    data.template = this.createTemplateObject(response.body.template);

    data.pages = this.parsePageLinks(response, '?', 'p');

    return data;
  }

  private prepareData<T extends { headers?: TemplateAllowedHeaders }>(data: T) {
    const { headers, ...templateData } = data;
    const updatedData: Omit<T, 'headers'> & { headers?: string } = { ...templateData };
    if (headers) {
      updatedData.headers = JSON.stringify(headers);
    }
    return updatedData;
  }

  /* Returns a list of account-level templates. */
  async list(query?: AccountTemplatesQuery): Promise<ListAccountTemplatesResult> {
    let updatedQuery = { ...query };
    if (!updatedQuery?.page) {
      // api returns 404 if page is not provided, so we default to first page
      updatedQuery.page = '?page=first';
    }
    return this.requestListWithPages(this.baseRoute, updatedQuery);
  }

  /** Get an account-level template */
  async get(templateName: string, query?: TemplateQuery): Promise<AccountTemplate> {
    const res = await this.request.get(urljoin(this.baseRoute, templateName), query);
    return this.createTemplateObject(res.body.template);
  }

  /** Store a new account-level template that is available across all domains for the account. */
  async create(
    data: AccountTemplateData
  ): Promise<CreateAccountTemplateResult> {
    const preparedData = this.prepareData<AccountTemplateData>(data);
    const res = await this.request.postWithFD(this.baseRoute, preparedData);
    return {
      status: res.status,
      message: res.body?.message,
      template: this.createTemplateObject(res.body.template)
    };
  }

  /** Update the description of an account-level template. */
  async update(
    templateName: string,
    data: AccountTemplateUpdateData
  ): Promise<UpdateAccountTemplateResult> {
    const res: UpdateTemplateAPIResponse = await this.request.putWithFD(urljoin(this.baseRoute, templateName), data);
    return {
      status: res.status,
      message: res.body?.message,
      template: res.body?.template
    }
  }

  /** Delete the account-level template specified in the url */
  async destroy(templateName: string): Promise<DestroyAccountTemplateResult> {
    const res: UpdateTemplateAPIResponse = await this.request.delete(urljoin(this.baseRoute, templateName))
    return {
      status: res.status,
      message: res.body?.message,
      template: res.body?.template
    }
  }

  /** Delete all account-level templates */
  async destroyAll(): Promise<MessageResponseWithStatus> {
    const res = await this.request.delete(this.baseRoute);
    return {
      status: res.status,
      message: res.body?.message
    };
  }

  /** Returns a paginated list of versions for an account-level template. */
  async listVersions(
    templateName: string,
    query?: AccountTemplatesQuery
  ): Promise<ListAccountTemplateVersionsResult> {
    const res = await this.request.get(urljoin(this.baseRoute, templateName, '/versions'), query);
    return this.parseListTemplateVersions(res);
  }

  /** Retrieve the information and content of the specified version of an account-level template. */
  async getVersion(templateName: string, versionName: string): Promise<GetAccountTemplateVersionResult> {
    const res: GetAccountTemplateVersionAPIResponse = await this.request.get(urljoin(this.baseRoute, templateName, '/versions/', versionName))
    return {
      template: this.createTemplateObject(res?.body?.template)
    };
  }

  /**
   * Adds a new version to an account-level template.
   * If the template doesn't contain any other versions, the first version becomes active.
  */
  async createVersion(
    templateName: string,
    versionData: CreateAccountTemplateVersionData
  ): Promise<CreateAccountTemplateVersionResult> {
    const preparedData = this.prepareData<CreateAccountTemplateVersionData>(versionData);
    const res: CreateAccountTemplateVersionAPIResponse = await this.request.postWithFD(
      urljoin(this.baseRoute, templateName, '/versions'),
      preparedData
    );
    return this.parseCreationVersionResponse(res);
  }

  /**
   * Update information or content of the specific version of an account-level template.
   */
  async updateVersion(
    templateName: string,
    versionName: string,
    versionData: UpdateAccountTemplateVersionData
  ): Promise<UpdateAccountTemplateVersionResult> {
    const preparedData = this.prepareData<UpdateAccountTemplateVersionData>(versionData);
    const res: UpdateAccountTemplateVersionAPIResponse = await this.request.putWithFD(
      urljoin(this.baseRoute, templateName, '/versions/', versionName),
      preparedData
    );
    return this.parseTemplateVersionResponse(res);
  }

  /**
   * Delete a specific version of an account-level template.
   */
  async destroyVersion(
    templateName: string,
    versionName: string
  ): Promise<DestroyAccountTemplateVersionResult> {
    const res: DestroyAccountTemplateVersionAPIResponse = await this.request.delete(urljoin(this.baseRoute, templateName, '/versions/', versionName));
    return this.parseTemplateVersionResponse(res);
  }

  /**
   * Copies an existing template into new templates with the provided names and account IDs.
   */
  async copyTemplate(
    templateName: string,
    copyRequests: AccountTemplateCopyRequest[]
  ): Promise<AccountTemplateCopyResult> {
    const data = { requests: copyRequests }
    const res: AccountTemplateCopyAPIResponse = await this.request.put(urljoin(this.baseRoute, templateName, '/copy'), data);
    return {
      status: res.status,
      message: res.body?.message,
      failed_copies: res.body.failed_copies,
      error: res.body?.error
    }
  }

  /**
   * Copies an existing version of an account-level template into a new version with the provided name.
  */
  async copyTemplateVersion(
    templateName: string,
    versionName: string,
    newVersionName: string,
    query?: CopyAccountTemplateVersionQuery
  ): Promise<CopiedAccountTemplateVersionResult> {

    const res: CopyAccountTemplateVersionAPIResponse = await this.request.put(
      urljoin(this.baseRoute, templateName, '/versions/', versionName, '/copy', newVersionName),
      {},
      { query }
    );
    return {
      status: res.status,
      message: res.body?.message,
      version: this.createVersionObject(res.body.version)
    }
  }

  /**
   * Renames the specified account level template
  */
  async renameTemplate(templateName: string, newTemplateName: string): Promise<UpdateAccountTemplateResult> {
    const res: UpdateTemplateAPIResponse = await this.request.put(urljoin(this.baseRoute, templateName, '/rename', newTemplateName));
    return {
      status: res.status,
      message: res.body?.message,
      template: res.body?.template
    }
  }
}
