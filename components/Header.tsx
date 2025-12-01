/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { useSettings } from '@/lib/state';

export default function Header() {
  const { voice, style } = useSettings();

  return (
    <header>
      <div className="header-content">
        <h1>Eburon Estate</h1>
        <p>{voice} • {style}</p>
      </div>
    </header>
  );
}