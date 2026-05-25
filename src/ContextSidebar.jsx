
import React from 'react';
import { 
  Plug, 
  HelpCircle, 
  ShoppingCart, 
  ExternalLink, 
  Ruler, 
  Image as ImageIcon, 
  Lock,
  Box,
  FolderOpen
} from 'lucide-react';

export default function ContextSidebar({ conversation, recipient }) {
  if (!conversation || !recipient) {
    return (
      <div className="h-full w-full flex items-center justify-center p-4 text-slate-400 text-xs font-medium text-center bg-white">
        No active conversation context selected.
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-white overflow-y-auto divide-y divide-slate-100">
      
      {/* SECTION 1: GLOBAL PARTICIPANT PROFILE COMPONENT */}
      <div className="p-4 flex flex-col items-center text-center">
        <img
          src={recipient.avatar || 'https://via.placeholder.com/150'}
          alt={recipient.name}
          className="w-16 h-16 rounded-full object-cover shadow-sm border-2 border-slate-100 mb-2 bg-slate-50"
        />
        <h3 className="font-bold text-slate-900 text-sm">{recipient.name}</h3>
        <p className="text-xs text-slate-400 mt-0.5 truncate w-full max-w-[200px]">{recipient.email}</p>
        
        <span className="mt-2.5 inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-slate-100 text-slate-600 border border-slate-200">
          Role: {recipient.role}
        </span>
      </div>

      {/* SECTION 2: DYNAMIC CONTEXT BLOCK ROUTING */}
      <div className="p-4 flex-1">
        
        {/* CASE A: BUYER-TO-AGENT / SUPPORT CHANNELS */}
        {(conversation.type === 'buyer-to-agent' || recipient.role === 'agent') && (
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Ticket Attributes
            </h4>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase">Channel Origin</label>
                <span className="text-xs font-medium text-slate-700 flex items-center gap-1.5 mt-1">
                  <Plug className="w-3.5 h-3.5 text-slate-400" /> System Integration Widget
                </span>
              </div>
              
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase">Active Status</label>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 mt-1">
                  ● Open Loop
                </span>
              </div>

              {/* WooCommerce Order Sync Integration Layout */}
              {conversation.context?.orderId ? (
                <div className="mt-4 pt-3 border-t border-dashed border-slate-200">
                  <label className="text-[10px] font-bold text-slate-900 uppercase tracking-tight mb-2 flex items-center gap-1.5">
                    <ShoppingCart className="w-3.5 h-3.5" /> WooCommerce Order Sync
                  </label>
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>ID: #{conversation.context.orderId}</span>
                      <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-blue-50 text-blue-700 uppercase">
                        {conversation.context.orderStatus || 'Processing'}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Fetched dynamically via custom integration hooks.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-4 pt-3 border-t border-dashed border-slate-200 text-center py-4 bg-slate-50/50 rounded-xl border border-slate-100">
                  <ShoppingCart className="w-4 h-4 mx-auto text-slate-300 mb-1" />
                  <p className="text-[10px] text-slate-400 font-medium">No associated WooCommerce orders link found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CASE B: BUYER-TO-MERCHANT / MERCHANT INQUIRIES */}
        {(conversation.type === 'buyer-to-merchant' || recipient.role === 'merchant') && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Product Context Reference
            </h4>
            
            {conversation.context?.productId ? (
              <div className="border border-slate-200 rounded-2xl p-3 bg-white shadow-2xs hover:shadow-xs transition duration-200">
                <img 
                  src={conversation.context.productImage || 'https://via.placeholder.com/300x150'} 
                  alt={conversation.context.productName} 
                  className="w-full h-32 object-cover rounded-xl bg-slate-50 mb-3 border border-slate-100"
                />
                <span className="text-[9px] font-bold uppercase text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded">
                  WooCommerce Item
                </span>
                <h5 className="font-bold text-slate-900 text-xs mt-2 truncate">
                  {conversation.context.productName}
                </h5>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-sm font-black text-slate-900">
                    {conversation.context.productPrice}
                  </span>
                  <a 
                    href="#view-storefront" 
                    onClick={(e) => { e.preventDefault(); alert("Routing user directly to local WordPress product permalink..."); }}
                    className="text-[10px] font-bold text-slate-500 hover:text-slate-900 transition flex items-center gap-0.5 group"
                  >
                    <span className="underline">View Product</span>
                    <ExternalLink className="w-2.5 h-2.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 px-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <Box className="w-5 h-5 mx-auto text-slate-300 mb-1.5" />
                <p className="text-xs font-medium text-slate-500">General Merchant Loop</p>
                <p className="text-[10px] text-slate-400 mt-0.5">This thread is not anchored to a single product listing item.</p>
              </div>
            )}
          </div>
        )}

        {/* CASE C: BUYER-TO-DESIGNER / CUSTOM DESIGN CHANNELS */}
        {(conversation.type === 'buyer-to-designer' || recipient.role === 'designer') && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Project Specification Assets
            </h4>
            <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
              Shared mockup attachments parsed out from the message upload stream hooks.
            </p>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="aspect-square bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center justify-center p-2 cursor-pointer hover:bg-slate-100 transition text-center">
                <Ruler className="w-5 h-5 text-slate-400 mb-1" />
                <span className="text-[9px] font-bold text-slate-600 truncate w-full">blueprint.pdf</span>
              </div>
              <div className="aspect-square bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center justify-center p-2 cursor-pointer hover:bg-slate-100 transition text-center">
                <ImageIcon className="w-5 h-5 text-slate-400 mb-1" />
                <span className="text-[9px] font-bold text-slate-600 truncate w-full">mockup_v2.png</span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* SECTION 3: SYSTEM ACTIONS */}
      <div className="p-4 bg-slate-50/50">
        <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-2">
          Administrative Directives
        </label>
        <button 
          onClick={() => alert("Marking session document status as closed/archived on MongoDB...")}
          className="w-full bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition text-xs font-bold text-slate-700 py-2 px-3 rounded-xl shadow-2xs cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Lock className="w-3.5 h-3.5" /> Close Conversation Loop
        </button>
      </div>

    </div>
  );
}