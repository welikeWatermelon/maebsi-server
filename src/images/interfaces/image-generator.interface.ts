export interface ImageRequest {
  /** 사진에 나올 옷. 영어로 색 + 소재 + 종류. 입는 순서대로. */
  pieces: string[];
}

/** 3:4 세로, 투명 배경 그림을 만드는 바깥 서비스. Gemini 연동은 이 인터페이스를 구현해 끼운다. 실패하면 예외를 던진다. */
export interface ImageGenerator {
  generate(request: ImageRequest): Promise<Buffer>;
}

export const IMAGE_GENERATOR = Symbol('IMAGE_GENERATOR');
