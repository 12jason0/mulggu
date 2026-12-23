import type { Metadata } from 'next';
import { TankList } from '../tank-list';

export const metadata: Metadata = {
  title: '예시 수조',
  description: '수조 크기, 물 깊이, 바닥재, 들어간 상품을 적어 둔 예시 수조예요',
};

export default function Tanks() {
  return (
    <main className="wrap page">
      <h1>예시 수조</h1>
      <p className="lead">들어간 상품과 크기를 적어 뒀어요. 플래너에서 그대로 열어 물건을 옮겨 볼 수 있어요</p>
      <TankList heading="h2" />
    </main>
  );
}
