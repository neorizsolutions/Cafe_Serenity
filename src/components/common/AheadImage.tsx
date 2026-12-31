'use client';

import Image, { type ImageProps } from 'next/image';
import responsiveImageLoader, { imagePlaceholder } from '@/lib/responsive-image-loader';
import useAheadImage from '@/lib/use-ahead-image';

// One observer per loading distance. Native lazy loading remains the no-JS fallback.
const emptyImage = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E';

export default function AheadImage({ ahead, ...props }: ImageProps & { ahead?: number }) {
  const immediate = Boolean(props.loading === 'eager' || props.preload);
  const { image, ready } = useAheadImage(immediate, ahead);
  return <>
    <Image {...props} alt={props.alt} placeholder={ready ? 'blur' : 'empty'} blurDataURL={ready ? imagePlaceholder(String(props.src)) : undefined} data-ahead-pending={ready ? undefined : true} src={ready ? props.src : emptyImage} loader={ready ? responsiveImageLoader : undefined} ref={image} loading={ready ? 'eager' : 'lazy'} />
    {!immediate && <noscript><style>{'[data-ahead-pending]{display:none!important}'}</style><Image {...props} alt={props.alt} loader={responsiveImageLoader} loading="lazy" /></noscript>}
  </>;
}
