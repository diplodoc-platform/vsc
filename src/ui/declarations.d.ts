declare module '*.css' {
    const content: Record<string, string>;
    export default content;
}

declare module '*.scss' {
    const content: Record<string, string>;
    export default content;
}

declare module '*.module.scss' {
    const content: Record<string, string>;
    export default content;
}

declare module '*.svg' {
    const content: string;
    export default content;
}

declare module '@diplodoc/latex-extension/runtime/styles' {}

declare module '@diplodoc/mermaid-extension/runtime' {}
