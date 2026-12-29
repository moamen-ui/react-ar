/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 * Copyright (c) Facebook, Inc. and its affiliates.
 */

import Router from 'next/router';
import NextLink from 'next/link';
import {useEffect, useRef, useState} from 'react';
import * as React from 'react';
import {createPortal} from 'react-dom';
import {IconSearch} from 'components/Icon/IconSearch';
import {asset, basePath} from 'utils/paths';
import {BidiText, isArabic} from 'components/BidiText';

export interface SearchProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

interface Hit {
  url: string;
  title: string;
  excerpt: string;
}

interface HitGroup {
  title: string;
  hits: Hit[];
}

const MAX_PAGES = 8;
const MAX_HITS_PER_PAGE = 4;

// The search index is written by `pagefind` after the export (scripts/buildPages.mjs).
let pagefindPromise: Promise<any> | null = null;
function loadPagefind() {
  pagefindPromise ??= import(
    /* webpackIgnore: true */ asset('/pagefind/pagefind.js')
  ).catch((e) => {
    pagefindPromise = null;
    throw e;
  });
  return pagefindPromise;
}

async function search(query: string): Promise<HitGroup[]> {
  const pagefind = await loadPagefind();
  const {results} = await pagefind.search(query);
  const pages = await Promise.all(
    results.slice(0, MAX_PAGES).map((result: any) => result.data())
  );
  return pages.map((page) => ({
    title: page.meta.title,
    hits: page.sub_results.slice(0, MAX_HITS_PER_PAGE).map((hit: any) => ({
      // next/link and the router add the base path again.
      url: hit.url.slice(basePath.length),
      title: hit.title,
      excerpt: hit.excerpt,
    })),
  }));
}

function isEditingContent(event: any) {
  const element = event.target;
  return (
    element.isContentEditable ||
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName)
  );
}

function useSearchKeyboardEvents({isOpen, onOpen, onClose}: SearchProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        (event.key === 'Escape' && isOpen) ||
        // On an Arabic keyboard layout the K key gives another letter, so check its place too.
        ((event.key === 'k' || (event.code === 'KeyK' && event.key > '~')) &&
          (event.metaKey || event.ctrlKey)) ||
        (!isEditingContent(event) && event.key === '/' && !isOpen)
      ) {
        event.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          onOpen();
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onOpen, onClose]);
}

function SearchModal({onClose}: {onClose: () => void}) {
  const [query, setQuery] = useState('');
  const [groups, setGroups] = useState<HitGroup[]>([]);
  const [status, setStatus] = useState<'idle' | 'done' | 'error'>('idle');
  const [selected, setSelected] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const hits = groups.flatMap((group) => group.hits);

  useEffect(() => {
    document.body.classList.add('DocSearch--active');
    // The first search is faster when the index is already there.
    loadPagefind().catch(() => {});
    return () => document.body.classList.remove('DocSearch--active');
  }, []);

  useEffect(() => {
    const text = query.trim();
    let isCurrent = true;
    const timer = setTimeout(
      async () => {
        let nextGroups: HitGroup[] = [];
        let nextStatus: 'idle' | 'done' | 'error' = 'idle';
        if (text !== '') {
          try {
            nextGroups = await search(text);
            nextStatus = 'done';
          } catch (e) {
            nextStatus = 'error';
          }
        }
        if (isCurrent) {
          setGroups(nextGroups);
          setStatus(nextStatus);
          setSelected(0);
        }
      },
      text === '' ? 0 : 150
    );
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({block: 'nearest'});
  }, [selected]);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing || hits.length === 0) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelected((selected + 1) % hits.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelected((selected - 1 + hits.length) % hits.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      onClose();
      Router.push(hits[selected].url);
    }
  }

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      className="DocSearch DocSearch-Container"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}>
      <div
        className="DocSearch-Modal"
        role="dialog"
        aria-modal="true"
        aria-label="بحث">
        <header className="DocSearch-SearchBar">
          <form
            className="DocSearch-Form"
            role="search"
            onSubmit={(event) => event.preventDefault()}>
            <label className="DocSearch-MagnifierLabel" htmlFor="search-input">
              <IconSearch />
              <span className="sr-only">بحث</span>
            </label>
            <input
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              id="search-input"
              className="DocSearch-Input"
              type="search"
              dir="auto"
              autoComplete="off"
              spellCheck={false}
              maxLength={128}
              placeholder="ابحث في الوثائق"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onKeyDown}
            />
          </form>
          <button type="button" className="DocSearch-Cancel" onClick={onClose}>
            إلغاء
          </button>
        </header>
        <div className="DocSearch-Dropdown" ref={listRef} aria-live="polite">
          {status !== 'done' && (
            <p className="DocSearch-Help">
              {status === 'error'
                ? 'تعذّر تحميل البحث. حاول مرة أخرى.'
                : 'اكتب كلمة للبحث في الوثائق'}
            </p>
          )}
          {status === 'done' && hits.length === 0 && (
            <p className="DocSearch-Help">
              لا توجد نتائج لـ «<bdi>{query.trim()}</bdi>»
            </p>
          )}
          {groups.map((group) => (
            <section className="DocSearch-Hits" key={group.hits[0]?.url}>
              <div className="DocSearch-Hit-source normal-case">
                <BidiText>{group.title}</BidiText>
              </div>
              <ul role="listbox" aria-label={group.title}>
                {group.hits.map((hit) => {
                  const index = hits.indexOf(hit);
                  return (
                    <li
                      key={hit.url}
                      className="DocSearch-Hit"
                      role="option"
                      aria-selected={index === selected}
                      onMouseMove={() => setSelected(index)}>
                      <NextLink href={hit.url} onClick={onClose}>
                        <div className="DocSearch-Hit-Container">
                          <div className="DocSearch-Hit-content-wrapper">
                            <span className="DocSearch-Hit-title">
                              <BidiText>{hit.title}</BidiText>
                            </span>
                            <span
                              className="DocSearch-Hit-path"
                              dir={isArabic(hit.excerpt) ? 'rtl' : 'ltr'}
                              // Pagefind escapes the text and adds only <mark>.
                              dangerouslySetInnerHTML={{__html: hit.excerpt}}
                            />
                          </div>
                        </div>
                      </NextLink>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <footer className="DocSearch-Footer">
          <ul className="DocSearch-Commands">
            <li>
              <kbd className="DocSearch-Commands-Key">↵</kbd>
              <span className="DocSearch-Label">للاختيار</span>
            </li>
            <li>
              <kbd className="DocSearch-Commands-Key">↓</kbd>
              <kbd className="DocSearch-Commands-Key">↑</kbd>
              <span className="DocSearch-Label">للتنقل</span>
            </li>
            <li>
              <kbd className="DocSearch-Commands-Key w-auto px-1">esc</kbd>
              <span className="DocSearch-Label">للإغلاق</span>
            </li>
          </ul>
        </footer>
      </div>
    </div>
  );
}

export function Search(props: SearchProps) {
  useSearchKeyboardEvents(props);
  return props.isOpen
    ? createPortal(<SearchModal onClose={props.onClose} />, document.body)
    : null;
}
