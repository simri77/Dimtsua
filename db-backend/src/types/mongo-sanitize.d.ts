declare module "mongo-sanitize" {
  export default function mongoSanitize<T>(value: T): T;
}
