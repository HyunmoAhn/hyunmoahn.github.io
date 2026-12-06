import React from 'react';
import Title from '@theme-original/BlogPostItem/Header/Title';
import type TitleType from '@theme/BlogPostItem/Header/Title';
import type { WrapperProps } from '@docusaurus/types';
import { SeriesLabel } from '../../../../code-snippet/aiChatSimulator/series/SeriesLabel';

type Props = WrapperProps<typeof TitleType>;

/** Puts the series label above a series post's title, on the post page and in post lists. */
export default function TitleWrapper(props: Props): React.JSX.Element {
  return (
    <>
      <SeriesLabel />
      <Title {...props} />
    </>
  );
}
