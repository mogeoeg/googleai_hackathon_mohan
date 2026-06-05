import React, { useState } from 'react';
import { Database, Link2, Key, Info, CheckCircle2, ListFilter, Code } from 'lucide-react';

interface SchemaTable {
  name: string;
  description: string;
  columns: {
    name: string;
    type: string;
    key?: 'PK' | 'FK';
    description: string;
  }[];
  sampleJson: Record<string, any>;
}

export default function DatabaseSchemaView() {
  const [activeTable, setActiveTable] = useState<string>('users');

  const SCHEMAS: Record<string, SchemaTable> = {
    users: {
      name: 'users',
      description: 'Critical user logins with associated security access privilege levels (Federated SSO Core Table).',
      columns: [
        { name: 'id', type: 'UUID (String)', key: 'PK', description: 'Unique surrogate user record identifier.' },
        { name: 'name', type: 'VARCHAR', description: 'Certified legitimate name.' },
        { name: 'email', type: 'VARCHAR', description: 'Unique registered email address.' },
        { name: 'role', type: 'VARCHAR (Enum)', description: "Access privilege level: 'member' | 'rcp' | 'admin'." }
      ],
      sampleJson: {
        id: 'usr-1',
        name: 'Suresh Kumar',
        email: 'suresh.kumar@madrasclub.org',
        role: 'member'
      }
    },
    members: {
      name: 'members',
      description: 'Detailed properties tied exclusively to resident club members with dynamic ledger due lists.',
      columns: [
        { name: 'member_id', type: 'VARCHAR', key: 'PK', description: 'Unique serial e.g. MHC-1847.' },
        { name: 'user_id', type: 'UUID (String)', key: 'FK', description: 'Foreign reference mapped to users.id.' },
        { name: 'exp_date', type: 'VARCHAR', description: 'Valued membership digital card expiration.' },
        { name: 'credit_balance', type: 'DECIMAL (INR)', description: 'Owed due sums or credit lines available.' }
      ],
      sampleJson: {
        member_id: 'MHC-1847',
        user_id: 'usr-1',
        exp_date: '12/2028',
        credit_balance: 15400.00
      }
    },
    rcp_members: {
      name: 'reciprocal_club_members',
      description: 'Reciprocal bilateral covenant introduced members tracking credentials verified on arrival.',
      columns: [
        { name: 'rcp_temp_id', type: 'UUID', key: 'PK', description: 'Temporary visitation token id.' },
        { name: 'user_id', type: 'UUID', key: 'FK', description: 'Linked general users.id record.' },
        { name: 'affiliated_club', type: 'VARCHAR', description: 'Verified sister organization name.' },
        { name: 'rcp_card_no', type: 'VARCHAR', description: 'Card serial provided by sister club.' },
        { name: 'letter_verification_info', type: 'TEXT', description: 'Secretary intro-letter audit trace details.' }
      ],
      sampleJson: {
        rcp_temp_id: 'rcp-temp-2849',
        user_id: 'usr-2',
        affiliated_club: 'Royal Golf Club Bangalore',
        rcp_card_no: 'RGC-5421',
        letter_verification_info: 'Reciprocal Membership Letter verified till Sept 2026'
      }
    },
    room_types: {
      name: 'room_types',
      description: 'Core metadata template cataloguing distinct heritage cottage categories.',
      columns: [
        { name: 'id', type: 'VARCHAR (Slug)', key: 'PK', description: "Category slug: 'cottage' | 'exec_suite' | 'suite' | 'deluxe'." },
        { name: 'name', type: 'VARCHAR', description: 'Exquisite branding title.' },
        { name: 'description', type: 'TEXT', description: 'Editorial layout description.' },
        { name: 'occupancy', type: 'VARCHAR', description: 'Standard guest boundaries.' },
        { name: 'tariff', type: 'DECIMAL', description: 'Nightly charge rate.' },
        { name: 'total_inventory', type: 'INTEGER', description: 'Number of rows constructed on estate.' }
      ],
      sampleJson: {
        id: 'cottage',
        name: 'Heritage Luxury Cottage',
        description: 'A secluded private colonial-style sanctuary...',
        occupancy: '2 Adults, 1 Child',
        tariff: 6000.00,
        total_inventory: 1
      }
    },
    bookings: {
      name: 'bookings',
      description: 'Reservation transactions logged against stay dates.',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', description: 'Surrogate reservation record identifier.' },
        { name: 'reference_number', type: 'VARCHAR', description: 'Unique alphanumeric identifier issued e.g. GHC-2026-0641.' },
        { name: 'check_in', type: 'DATE', description: 'Inclusive check-in arrivals bounds.' },
        { name: 'check_out', type: 'DATE', description: 'Departure date checkout.' },
        { name: 'room_type_id', type: 'VARCHAR', key: 'FK', description: 'Reference category to room_types.id.' },
        { name: 'total_charge', type: 'DECIMAL', description: 'Aggregated base rates + extra charges + taxes.' },
        { name: 'deposit_paid', type: 'DECIMAL', description: 'Advance payment collected.' },
        { name: 'status', type: 'VARCHAR', description: "Booking lifecycle: 'pending'|'approved'|'occupied'|'cancelled'|'checked_out'." }
      ],
      sampleJson: {
        id: 'res-401',
        reference_number: 'GHC-2026-0641',
        check_in: '2026-05-25',
        check_out: '2026-05-28',
        room_type_id: 'cottage',
        total_charge: 21240.00,
        deposit_paid: 21240.00,
        status: 'checked_out'
      }
    },
    booking_guests: {
      name: 'booking_guests',
      description: 'Credential summaries corresponding strictly to Guest reservations.',
      columns: [
        { name: 'guest_id', type: 'UUID', key: 'PK', description: 'Surrogate record identifier.' },
        { name: 'booking_id', type: 'UUID', key: 'FK', description: 'Linked parent bookings.id index.' },
        { name: 'guest_name', type: 'VARCHAR', description: 'Guest name.' },
        { name: 'gov_id_type', type: 'VARCHAR', description: "Aadhaar | Passport | Driving License | PAN." },
        { name: 'gov_id_number', type: 'VARCHAR', description: 'Encrypted document string.' },
        { name: 'id_scan_uploaded', type: 'BOOLEAN', description: 'Confirms digital proof has been logged.' }
      ],
      sampleJson: {
        guest_id: 'gst-102',
        booking_id: 'res-402',
        guest_name: 'Dr. Mukund Nair',
        gov_id_type: 'passport',
        gov_id_number: 'K9920102L',
        id_scan_uploaded: true
      }
    },
    payments: {
      name: 'payments',
      description: 'Transaction trace records tracking secured digital channels.',
      columns: [
        { name: 'payment_id', type: 'UUID', key: 'PK', description: 'Encrypted payment transaction receipt trace.' },
        { name: 'booking_id', type: 'UUID', key: 'FK', description: 'Linked bookings.id record.' },
        { name: 'amount_transacted', type: 'DECIMAL', description: 'Actual sums deposited.' },
        { name: 'method', type: 'VARCHAR', description: "UPI | Credit Card | Debit Card | Net Banking." },
        { name: 'status', type: 'VARCHAR', description: 'Payment lifecycle status: pending, completed, refunded.' }
      ],
      sampleJson: {
        payment_id: 'pay-tx-29402941',
        booking_id: 'res-403',
        amount_transacted: 10207.50,
        method: 'credit_card',
        status: 'completed'
      }
    },
    tally_logs: {
      name: 'tally_sync_logs',
      description: 'Synchronized histories detailed for audit by accounting specialists and ODBC gateway queries.',
      columns: [
        { name: 'sync_id', type: 'UUID', key: 'PK', description: 'Trace id generated per execution.' },
        { name: 'sync_timestamp', type: 'TIMESTAMP', description: 'Detailed synchronization timestamp.' },
        { name: 'type', type: 'VARCHAR', description: 'Accounting catalog category: invoice, payment, refund.' },
        { name: 'status', type: 'VARCHAR', description: 'Gateway connection status: success, error, pending.' },
        { name: 'records_synced', type: 'INTEGER', description: 'Records updated in Tally.' }
      ],
      sampleJson: {
        sync_id: 'tally-lc-1',
        sync_timestamp: '2026-06-04T12:30:00Z',
        type: 'invoice',
        status: 'success',
        records_synced: 3
      }
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6" id="schema-viewer-root">
      
      {/* Intro section */}
      <div className="border-b border-gray-150 pb-4 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h3 className="font-serif text-2xl text-brand-navy font-bold font-heading flex items-center gap-2">
            <Database className="h-6 w-6 text-brand-gold" /> Relational Database Blueprint Schema
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Enterprise relational data models mapping covenants security levels, payments trace, guest uploads, and Tally logs.
          </p>
        </div>
        <span className="text-xs font-mono bg-brand-gold-light text-brand-navy px-3 py-1 rounded border border-brand-gold/20 flex items-center gap-1">
          ⚙ SQLite / PostgreSQL Relational Covenants compliant
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Table Selector Panel */}
        <div className="space-y-2 border-r border-gray-100 pr-4">
          <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest block mb-2 px-2">Table Registers</span>
          {Object.keys(SCHEMAS).map(tblKey => (
            <button
              key={tblKey}
              onClick={() => setActiveTable(tblKey)}
              className={`w-full text-left px-3 py-2.5 rounded text-xs tracking-wider font-semibold transition-all flex items-center justify-between ${
                activeTabName(tblKey) 
                  ? 'bg-brand-navy text-brand-gold border-l-4 border-brand-gold font-bold shadow-sm' 
                  : 'text-gray-650 hover:bg-gray-100'
              }`}
            >
              <span className="font-mono">📂 {SCHEMAS[tblKey].name}</span>
              <ChevronBadge active={activeTabName(tblKey)} />
            </button>
          ))}
        </div>

        {/* Detailed Schema view */}
        <div className="lg:col-span-3 space-y-6" id="schema-columns-detail">
          
          {/* Table descriptions */}
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-1.5 border-l-4 border-brand-gold">
            <h4 className="font-mono text-sm font-semibold text-brand-navy lowercase">Table: {SCHEMAS[activeTable].name}</h4>
            <p className="text-xs text-gray-600 leading-relaxed font-sans">{SCHEMAS[activeTable].description}</p>
          </div>

          {/* Database Columns table */}
          <div className="space-y-4">
            <h5 className="text-xs font-semibold uppercase tracking-wider font-sans text-gray-700 flex items-center gap-1.5">
              <Code className="h-4 w-4 text-brand-gold" /> Schema Attributes & Keys definition
            </h5>

            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-300 bg-gray-50 font-mono text-[10px] uppercase text-gray-500">
                  <th className="py-2.5 px-3">Attribute Name</th>
                  <th className="py-2.5">Data Type</th>
                  <th className="py-2.5 text-center">Constraint Key</th>
                  <th className="py-2.5">Description / Mapping rule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {SCHEMAS[activeTable].columns.map(col => (
                  <tr key={col.name} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3 font-mono font-bold text-brand-navy">{col.name}</td>
                    <td className="py-3 font-mono text-gray-500">{col.type}</td>
                    <td className="py-3 text-center">
                      {col.key ? (
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                          col.key === 'PK' ? 'bg-brand-gold/20 text-brand-navy border border-brand-gold/30' : 'bg-brand-navy/15 text-brand-navy'
                        }`}>
                          {col.key}
                        </span>
                      ) : (
                        <span className="text-gray-300">-</span>
                      )}
                    </td>
                    <td className="py-3 text-xs text-gray-600 font-sans">{col.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sample JSON payload code drawer */}
          <div className="space-y-2 pt-2">
            <h5 className="text-xs font-semibold uppercase tracking-wider font-sans text-gray-700 flex items-center gap-1.5">
              💾 Raw JSON matching data mock representation
            </h5>
            <div className="bg-brand-navy rounded-lg p-4 text-xs font-mono text-[#D4AF37] border border-brand-gold/30 overflow-auto max-h-56 shadow-inner select-all">
              <pre>{JSON.stringify(SCHEMAS[activeTable].sampleJson, null, 2)}</pre>
            </div>
          </div>

        </div>

      </div>

    </div>
  );

  function activeTabName(name: string) {
    return activeTable === name;
  }
}

function ChevronBadge({ active }: { active: boolean }) {
  if (!active) return null;
  return <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />;
}
