'use client';

import Image from 'next/image';
import { Expand, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { menuPhoto } from '@/data/cafe-menu/items';
import useAheadImage from '@/lib/use-ahead-image';
import styles from './MenuExplorer.module.css';

type Props = {
  item: { id: string; name: string; malayalam?: string };
  eager?: boolean;
};

export default function MenuPhoto({ item, eager = false }: Props) {
  const { thumbnail, preview } = menuPhoto(item.id);
  const { image, ready } = useAheadImage(eager, 600);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const alt = `Illustration of ${item.name}`;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.showModal();
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  return <>
    <button type="button" className={styles.photo} onClick={() => setOpen(true)}
      aria-label={`View ${item.name} image`} aria-haspopup="dialog">
      <Image ref={image} src={thumbnail} alt={alt} fill unoptimized loading={ready ? 'eager' : 'lazy'} />
      <Expand size={15} aria-hidden="true" />
    </button>
    {open && <dialog ref={dialog} className="menu-image-dialog" aria-label={`${item.name} image preview`}
      onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="menu-image-dialog-heading">
        <h2>{item.name}</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close image preview"><X size={22} /></button>
      </div>
      <div className="menu-image-dialog-art" style={{ backgroundImage: `url("${thumbnail}")` }}>
        <Image src={preview} alt={alt} fill unoptimized loading="eager" />
      </div>
      {item.malayalam && <p lang="ml">{item.malayalam}</p>}
    </dialog>}
  </>;
}
