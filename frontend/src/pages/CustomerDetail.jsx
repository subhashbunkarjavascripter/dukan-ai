// import { useParams } from "react-router-dom";
// import { useEffect, useState } from "react";

// export default function CustomerDetail() {
//   const { id } = useParams();
//   const [data, setData] = useState(null);

// useEffect(() => {
//   window.api.getCustomerDetail(Number(id))
//     .then(setData);
// }, [id]);

//   if (!data) return <p>Loading...</p>;

//   return (
//     <div className="p-4">
//       <h1 className="text-2xl font-bold">{data.customer.name}</h1>
//       <p className="text-gray-500">{data.customer.phone}</p>

//       <h2 className="mt-6 mb-2 font-semibold">Invoices</h2>

//       <div className="space-y-3">
//         {data.invoices.map(inv => (
//           <div
//             key={inv.id}
//             className="bg-white p-3 rounded-lg shadow-sm border"
//           >
//             <div className="flex justify-between">
//               <span>#{inv.invoice_no}</span>
//               <span className="font-semibold">₹{inv.total}</span>
//             </div>
//             <p className="text-xs text-gray-400">
//               {new Date(inv.created_at).toLocaleDateString()}
//             </p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }





import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    window.api.getCustomerDetail(Number(id)).then(setData);
  }, [id]);

  if (!data) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">{data.customer.name}</h1>
      <p className="text-gray-500">{data.customer.phone}</p>

      <h2 className="mt-6 mb-2 font-semibold">Invoices</h2>

      <div className="space-y-3">
        {data.invoices.map((inv) => (
          <div
            key={inv.id}
            onClick={() => navigate(`/invoice/${inv.id}`)}
            className="
              bg-white p-3 rounded-lg shadow-sm border
              cursor-pointer
              hover:bg-gray-50
              transition
            "
          >
            <div className="flex justify-between">
              <span>#{inv.invoice_no}</span>
              <span className="font-semibold">₹{inv.total}</span>
            </div>
            <p className="text-xs text-gray-400">
              {new Date(inv.created_at).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
