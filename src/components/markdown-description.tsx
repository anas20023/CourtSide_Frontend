import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Props = {
  source?: string;
  className?: string;
};

export function MarkdownDescription({ source, className = '' }: Props) {
  return (
    <div
      className={`min-w-0 space-y-2 wrap-anywhere text-sm leading-relaxed text-muted-foreground
        [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base
        [&_:is(h1,h2,h3,h4,h5,h6,strong)]:font-semibold
        [&_:is(h1,h2,h3,h4,h5,h6,strong,a)]:text-foreground
        [&_a]:underline [&_a]:underline-offset-2
        [&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:pl-5
        [&_blockquote]:border-l-2 [&_blockquote]:pl-3
        [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-3
        [&_table]:block [&_table]:overflow-x-auto [&_:is(td,th)]:border [&_:is(td,th)]:p-2
        ${className}`}
    >
      <ReactMarkdown skipHtml remarkPlugins={[remarkGfm]}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
