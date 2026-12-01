import * as NodeFormData from 'form-data';
import { Readable } from 'stream';
import {
  FormDataInput, InputFormData, AttachmentInfo, FormDataBuilderConfig,
  CreatedFormData
} from '../../Types/Common/index.js';
import APIError from './Error.js';

import {
  CustomFile,
  CustomFileData,
  FormDataInputValue,
  MessageAttachment,
  MimeMessage
} from '../../Types/index.js';
import AttachmentsHandler from './AttachmentsHandler.js';

class FormDataBuilder {
  private FormDataConstructor: InputFormData;
  private fileKeys: string[];
  private attachmentsHandler: AttachmentsHandler;
  private useFetch?: boolean;
  private keyReplacementMap: Map<string, string>;

  constructor(FormDataConstructor: InputFormData, config: FormDataBuilderConfig) {
    this.FormDataConstructor = FormDataConstructor;
    this.fileKeys = ['attachment', 'inline', 'multipleValidationFile', 'suppressionUploadFile', 'listMembersUploadFile'];
    this.keyReplacementMap = new Map([
      ['multipleValidationFile', 'file'],
      ['suppressionUploadFile', 'file'],
      ['listMembersUploadFile', 'members']
    ]);
    this.attachmentsHandler = new AttachmentsHandler();
    this.useFetch = config?.useFetch;
  }

  public async createFormData(data: FormDataInput): Promise<CreatedFormData> {
    if (!data) {
      throw new Error('Please provide data object');
    }

    const formDataInstance = new this.FormDataConstructor();
    const isFormDataP = this.isFormDataPackage(formDataInstance);
    if (isFormDataP && this.useFetch) {
      // in case form-data package is used fetch client thinks form-data is of the string type
      // also Content-Type is recognized incorrectly
      throw APIError.getUserDataError(
        '"form-data" npm package detected, and it can not be used together with "fetch" client',
        'fetch client does not recognize object created by form-data package as valid FormData instance'
      );
    }

    const keys = Object.keys(data).filter(function (key) { return data[key]; });
    // One key after the other, so the parts keep the order they were given in.
    const formData: NodeFormData | FormData = await keys.reduce(
      async (formDataAccPromise: Promise<NodeFormData | FormData>, key) => {
        const formDataAcc = await formDataAccPromise;
        if (this.fileKeys.includes(key)) {
          const attachmentValue = data[key];
          if (this.isMessageAttachment(attachmentValue)) {
            await this.addFilesToFD(key, attachmentValue, formDataAcc);
            return formDataAcc;
          }
          throw APIError.getUserDataError(
            `Unknown value ${data[key]} with type ${typeof data[key]} for property "${key}"`,
            `The key "${key}" should have type of Buffer, Stream, File, or String `
          );
        }

        if (key === 'message') { // mime message
          const messageValue = data[key];
          if (!messageValue || !this.isMIME(messageValue)) {
            throw APIError.getUserDataError(
              `Unknown data type for "${key}" property`,
              'The mime data should have type of Buffer, String or Blob'
            );
          }
          this.addMimeDataToFD(key, messageValue, formDataAcc);
          return formDataAcc;
        }

        this.addCommonPropertyToFD(key, data[key], formDataAcc);
        return formDataAcc;
      },
      Promise.resolve(formDataInstance)
    );

    const result = {
      formData,
      dataSize: 0
    };

    if (this.useFetch && !isFormDataP) {
      // axios trick to get correct Content-Type with boundary
      // otherwise boundary is missing and request fails
      Object.defineProperty(formData, 'getHeaders', {
        value: () => ({ 'Content-Type': undefined }),
      });

      // calculating FD size for fetch client.
      // Axios maxBodyLength does not work with fetch provider
      if (Response !== undefined) {
        const resObj = new Response(formData as unknown as BodyInit);
        const blob = await resObj.blob();
        result.dataSize = blob.size;
      }
    }
    return result;
  }

  private addMimeDataToFD(
    key: string,
    data: MimeMessage,
    formDataInstance: NodeFormData | FormData
  ): void {
    if (typeof data === 'string') { // if string only two parameters should be used.
      formDataInstance.append(key, data as string);
      return;
    }

    if (this.isFormDataPackage(formDataInstance)) { // form-data package is used
      const nodeFormData = formDataInstance as NodeFormData;
      nodeFormData.append(key, data, { filename: 'MimeMessage' });
      return;
    }

    if (typeof Blob === 'function') { // either node > 18 or browser
      const browserFormData = formDataInstance as FormData; // Browser compliant FormData
      if (data instanceof Blob) {
        browserFormData.append(key, data, 'MimeMessage');
        return;
      }
      if (this.attachmentsHandler.isBuffer(data)) { // node environment
        const blobInstance = new Blob([data]);
        browserFormData.append(key, blobInstance, 'MimeMessage');
      }
    }
  }

  public isMIME(data: unknown) : data is MimeMessage {
    return typeof data === 'string'
      || (typeof Blob === 'function' && data instanceof Blob)
      || this.attachmentsHandler.isBuffer(data)
      || (typeof ReadableStream !== 'undefined' && data instanceof ReadableStream);
  }

  private isFormDataPackage(obj: unknown): obj is NodeFormData {
    return typeof obj === 'object'
      && obj !== null
      && typeof (obj as NodeFormData).getHeaders === 'function';
  }

  private isMessageAttachment(value: unknown): value is MessageAttachment {
    return (
      this.attachmentsHandler.isCustomFile(value)
      || typeof value === 'string'
      || (typeof File !== 'undefined' && value instanceof File)
      || (typeof Blob !== 'undefined' && value instanceof Blob)
      || this.attachmentsHandler.isBuffer(value)
      || this.attachmentsHandler.isStream(value)
      || (
        Array.isArray(value) && value.every(
          (item) => this.attachmentsHandler.isCustomFile(item)
            || (typeof File !== 'undefined' && item instanceof File)
            || (typeof Blob !== 'undefined' && item instanceof Blob)
            || this.attachmentsHandler.isBuffer(item)
            || this.attachmentsHandler.isStream(item)
        )
      )

    );
  }

  private async addFilesToFD(
    propertyName: typeof this.fileKeys[number],
    value: MessageAttachment,
    formDataInstance: NodeFormData | FormData
  ): Promise<void> {
    const appendFileToFD = async (
      originalKey: string,
      attachment: CustomFile | File | string| CustomFileData,
      formData: NodeFormData | FormData
    ): Promise<void> => {
      const key = this.keyReplacementMap.get(originalKey) || originalKey;

      const objData = this.attachmentsHandler.convertToFDexpectedShape(attachment);
      const options: AttachmentInfo = this.attachmentsHandler.getAttachmentInfo(attachment);

      if (this.isFormDataPackage(formData)) {
        const fd = formData as NodeFormData;
        const data = typeof objData === 'string' ? Buffer.from(objData) : objData;
        fd.append(key, data, options);
        return;
      }

      if (typeof Blob === 'function') { // either node > 18 or browser
        const browserFormData = formDataInstance as FormData; // Browser compliant FormData

        if (typeof objData === 'string' || this.attachmentsHandler.isBuffer(objData)) {
          const blobInstance = new Blob([objData]);
          browserFormData.append(key, blobInstance, options.filename);
          return;
        }

        if (objData instanceof Blob) {
          browserFormData.append(key, objData, options.filename);
          return;
        }

        if (this.attachmentsHandler.isStream(objData)) {
          // Spec FormData only takes a real Blob (undici in Node 24 checks
          // instanceof), so the stream is read into one.
          const blob = await this.attachmentsHandler.getBlobFromStream(
            objData as unknown as Readable,
            options.contentType
          );
          // Needs to be append for multiple files, otherwise only last file is attached.
          browserFormData.append(key, blob, options.filename);
        }
      }
    };

    if (Array.isArray(value)) {
      // One after the other, so the files keep the order they were given in.
      const items = value as Array<CustomFile | File | string | CustomFileData>;
      await items.reduce(
        (previous: Promise<void>, item) => previous.then(
          () => appendFileToFD(propertyName, item, formDataInstance)
        ),
        Promise.resolve()
      );
    } else {
      await appendFileToFD(propertyName, value, formDataInstance);
    }
  }

  private addCommonPropertyToFD(
    key: string,
    value: FormDataInputValue,
    formDataAcc: NodeFormData | FormData
  ): void {
    const addValueBasedOnFD = (fdKey: string, fdValue: FormDataInputValue): void => {
      if (this.isFormDataPackage(formDataAcc)) {
        if (typeof fdValue === 'object') {
          // eslint-disable-next-line no-console
          console.warn('The received value is an object. \n'
          + '"JSON.Stringify" will be used to avoid TypeError \n'
          + 'To remove this warning: \n'
          + 'Consider switching to built-in FormData or converting the value on your own.\n');
          return formDataAcc.append(fdKey, JSON.stringify(fdValue));
        }
        return formDataAcc.append(fdKey, fdValue);
      }
      if (typeof fdValue === 'string') {
        return formDataAcc.append(fdKey, fdValue);
      }
      if (typeof Blob === 'function' && fdValue instanceof Blob) {
        return formDataAcc.append(fdKey, fdValue);
      }
      throw APIError.getUserDataError(
        'Unknown value type for Form Data. String or Blob expected',
        'Browser compliant FormData allows only string or Blob values for properties that are not attachments.'
      );
    };

    if (Array.isArray(value)) {
      value.forEach(function (item: FormDataInputValue) {
        addValueBasedOnFD(key, item);
      });
    } else if (value != null) {
      addValueBasedOnFD(key, value);
    }
  }
}
export default FormDataBuilder;
