import { selectRows } from '@/lib/mysql/db';
import type { RowDataPacket } from 'mysql2';

export default async function PublicLabel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await selectRows<(RowDataPacket & { order_number:number; customer_name:string|null; status:string; tracking_code:string|null })[]>('SELECT order_number,customer_name,status,tracking_code FROM commerce_orders WHERE id=? LIMIT 1',[id]);
  const order = rows[0];
  return <main className="min-h-screen bg-slate-100 p-6"><div className="mx-auto max-w-md rounded-xl border-2 border-black bg-white p-5 shadow"><h1 className="border-b-2 border-black pb-4 text-xl font-bold">POPForge</h1>{order?<><p className="mt-5 text-xs uppercase">Etiqueta online</p><h2 className="text-2xl font-bold">Encomenda #{order.order_number}</h2><p className="mt-4"><b>Destinatário</b><br/>{order.customer_name||'Cliente'}</p><p className="mt-4"><b>Estado</b><br/>{order.status}</p><p className="mt-4"><b>Rastreio</b><br/>{order.tracking_code||'Ainda não atribuído'}</p></>:<p>Etiqueta não encontrada.</p>}</div></main>;
}
