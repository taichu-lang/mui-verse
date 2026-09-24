export type MessageRole = "user" | "assistant" | "system";

export interface Message {
  // id represents the serial primary key of this message in storage, it will
  // be used to query the historical messages.
  id?: number;
  message_id: string;
  role: MessageRole;
  content: string;
  annotations?: MessageAnnotation[];
  interrupted?: boolean;
  hasError?: boolean;
}

export interface MessageAnnotation {
  id: number;
  type: AnnotationSourceType;
  message_id: string;
  start_index: number;
  end_index: number;
  payload:
    | AnnotationSelectionPayload
    | AnnotationFilePayload
    | AnnotationSearchPayload;
  owner: number;
}

export type AnnotationSourceType =
  "selection" | "file" | "image" | "web_search";

export type FileStatus = "uploading" | "error" | "uploaded";

export interface Annotation {
  key: string;
  type: AnnotationSourceType;
  payload: AnnotationSelectionPayload | AnnotationFilePayload;
  file_id?: number;
}

export interface AnnotationSelectionPayload {
  content: string;
  message_id: string;
}

// Note that those underscored fields are only used in the web side, they wil be
// skipped in JSON.stringify(). Ex:
//
// JSON.stringify(AnnotationFilePayload, skipJsonUnderscore)
export interface AnnotationFilePayload {
  name: string;
  status: FileStatus;
  url: string;

  // The origin file blob, used for retry.
  _blob?: File;
}

export interface AnnotationSearchPayload {
  title: string;
  url: string;
  site_name?: string;
  icon?: string;
}

export type BubbleOperator = "branch";
export type onBubbleAction = (
  message: Message,
  operator: BubbleOperator,
) => void;
