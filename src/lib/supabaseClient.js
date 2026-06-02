import { createClient } from '@supabase/supabase-js';

// Kredensial Supabase dari Environment Variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Cek apakah kredensial asli tersedia
const isRealSupabase = supabaseUrl && supabaseAnonKey && supabaseUrl !== 'YOUR_SUPABASE_URL';

// -------------------------------------------------------------
// LOCALSTORAGE MOCK DATABASE SEED DATA
// -------------------------------------------------------------
const DEFAULT_BIDANG = [
  { id: 1, kode: 'YANMED', nama: 'Bidang Pelayanan' },
  { id: 2, kode: 'PENUNJANG', nama: 'Bidang Penunjang' },
  { id: 3, kode: 'DALMUTU', nama: 'Bidang Pengendalian' },
  { id: 4, kode: 'SEKRET', nama: 'Sekretariat' }
];

const DEFAULT_SPO = [];

// Inisialisasi data localStorage jika belum ada
if (!localStorage.getItem('gospo_bidang')) {
  localStorage.setItem('gospo_bidang', JSON.stringify(DEFAULT_BIDANG));
}

// Bersihkan data dummy lama sekali saja agar user bisa entry sendiri
if (localStorage.getItem('gospo_has_cleared_dummy') !== 'true') {
  localStorage.removeItem('gospo_spo');
  localStorage.setItem('gospo_has_cleared_dummy', 'true');
}

if (!localStorage.getItem('gospo_spo')) {
  localStorage.setItem('gospo_spo', JSON.stringify(DEFAULT_SPO));
}

// -------------------------------------------------------------
// MOCK SUPABASE CLIENT IMPLEMENTATION
// -------------------------------------------------------------
class MockSupabaseClient {
  constructor() {
    this.auth = {
      signUp: async ({ email, password }) => {
        return { data: { user: { id: 'admin-uuid', email } }, error: null };
      },
      signInWithPassword: async ({ email, password }) => {
        if (email === 'admin@rubini.go.id' && password === 'admin123') {
          const session = {
            access_token: 'mock-jwt-token',
            user: { id: 'admin-uuid', email, user_metadata: { nama_lengkap: 'Administrator RS Rubini' } }
          };
          localStorage.setItem('gospo_session', JSON.stringify(session));
          this._triggerAuthChange('SIGNED_IN', session);
          return { data: { session, user: session.user }, error: null };
        } else {
          return { data: null, error: { message: 'Kombinasi Email dan Kata Sandi salah.' } };
        }
      },
      signOut: async () => {
        localStorage.removeItem('gospo_session');
        this._triggerAuthChange('SIGNED_OUT', null);
        return { error: null };
      },
      getSession: async () => {
        const sessionStr = localStorage.getItem('gospo_session');
        return { data: { session: sessionStr ? JSON.parse(sessionStr) : null }, error: null };
      },
      onAuthStateChange: (callback) => {
        if (!this._authCallbacks) this._authCallbacks = [];
        this._authCallbacks.push(callback);
        // Panggil callback segera dengan session saat ini
        const sessionStr = localStorage.getItem('gospo_session');
        const session = sessionStr ? JSON.parse(sessionStr) : null;
        callback(session ? 'SIGNED_IN' : 'SIGNED_OUT', session);
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                this._authCallbacks = this._authCallbacks.filter(cb => cb !== callback);
              }
            }
          }
        };
      }
    };

    this.storage = {
      from: (bucketName) => ({
        upload: async (filePath, file) => {
          // Simpan informasi file ke local storage
          const fileId = Math.random().toString(36).substring(7);
          const fileUrl = `mock-storage-url-${fileId}`;
          const mockFile = {
            name: file.name,
            size: file.size,
            type: file.type,
            url: fileUrl,
            uploadedAt: new Date().toISOString()
          };
          
          const files = JSON.parse(localStorage.getItem('gospo_mock_files') || '{}');
          files[fileUrl] = mockFile;
          localStorage.setItem('gospo_mock_files', JSON.stringify(files));

          return { data: { path: filePath, url: fileUrl }, error: null };
        },
        createSignedUrl: async (filePath, expiresIn) => {
          // Temukan URL dari path berkas
          return { data: { signedUrl: filePath }, error: null };
        },
        remove: async (paths) => {
          return { data: { success: true }, error: null };
        }
      })
    };
  }

  _triggerAuthChange(event, session) {
    if (this._authCallbacks) {
      this._authCallbacks.forEach(cb => cb(event, session));
    }
  }

  // Builder query untuk database mock
  from(tableName) {
    const client = this;
    return {
      _tableName: tableName,
      _filters: [],
      _order: null,
      _single: false,

      select(columns = '*') {
        // Hanya parsing select
        return this;
      },

      eq(column, value) {
        this._filters.push({ type: 'eq', column, value });
        return this;
      },

      order(column, { ascending = true } = {}) {
        this._order = { column, ascending };
        return this;
      },

      single() {
        this._single = true;
        return this;
      },

      // Fungsionalitas Eksekusi Query
      async then(resolve) {
        try {
          const rawData = localStorage.getItem(`gospo_${this._tableName}`);
          let items = rawData ? JSON.parse(rawData) : [];

          // Hubungkan Bidang ke SPO jika memuat SPO dan membutuhkan relasi
          if (this._tableName === 'spo') {
            const bidangRaw = localStorage.getItem('gospo_bidang');
            const bidangItems = bidangRaw ? JSON.parse(bidangRaw) : [];
            items = items.map(spo => {
              const matchedBidang = bidangItems.find(b => b.id === Number(spo.bidang_id));
              return {
                ...spo,
                bidang: matchedBidang || null
              };
            });
          }

          // Terapkan Filter
          for (const filter of this._filters) {
            if (filter.type === 'eq') {
              items = items.filter(item => {
                const val = item[filter.column];
                // Jika membandingkan objek relasi, abaikan filter langsung
                if (typeof val === 'object' && val !== null) {
                  return true;
                }
                return String(val) === String(filter.value);
              });
            }
          }

          // Terapkan Urutan
          if (this._order) {
            const { column, ascending } = this._order;
            items.sort((a, b) => {
              let valA = a[column];
              let valB = b[column];
              if (typeof valA === 'string') valA = valA.toLowerCase();
              if (typeof valB === 'string') valB = valB.toLowerCase();
              
              if (valA < valB) return ascending ? -1 : 1;
              if (valA > valB) return ascending ? 1 : -1;
              return 0;
            });
          }

          if (this._single) {
            resolve({ data: items.length > 0 ? items[0] : null, error: items.length > 0 ? null : { message: "Data tidak ditemukan." } });
          } else {
            resolve({ data: items, error: null });
          }
        } catch (err) {
          resolve({ data: null, error: { message: err.message } });
        }
      },

      async insert(newData) {
        try {
          const rawData = localStorage.getItem(`gospo_${this._tableName}`);
          const items = rawData ? JSON.parse(rawData) : [];
          
          // Formating data input
          const normalizedData = Array.isArray(newData) ? newData : [newData];
          const newEntries = normalizedData.map(data => {
            const entry = {
              id: data.id || Math.random().toString(36).substring(7),
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              ...data
            };
            return entry;
          });

          // Cek keunikan Nomor SPO
          if (this._tableName === 'spo') {
            for (const entry of newEntries) {
              const duplicate = items.find(item => item.nomor_spo === entry.nomor_spo);
              if (duplicate) {
                throw new Error(`Nomor SPO '${entry.nomor_spo}' sudah terdaftar.`);
              }
            }
          }

          items.push(...newEntries);
          localStorage.setItem(`gospo_${this._tableName}`, JSON.stringify(items));
          return { data: Array.isArray(newData) ? newEntries : newEntries[0], error: null };
        } catch (err) {
          return { data: null, error: { message: err.message } };
        }
      },

      async update(updateFields) {
        try {
          const rawData = localStorage.getItem(`gospo_${this._tableName}`);
          const items = rawData ? JSON.parse(rawData) : [];
          let updatedItem = null;

          // Temukan index dengan filter eq
          const eqFilter = this._filters.find(f => f.type === 'eq' && f.column === 'id');
          if (!eqFilter) throw new Error("Update memerlukan filter ID eq()");

          const index = items.findIndex(item => String(item.id) === String(eqFilter.value));
          if (index !== -1) {
            // Cek keunikan Nomor SPO jika diubah
            if (this._tableName === 'spo' && updateFields.nomor_spo) {
              const duplicate = items.find(item => item.nomor_spo === updateFields.nomor_spo && String(item.id) !== String(eqFilter.value));
              if (duplicate) {
                throw new Error(`Nomor SPO '${updateFields.nomor_spo}' sudah terdaftar.`);
              }
            }

            items[index] = {
              ...items[index],
              ...updateFields,
              updated_at: new Date().toISOString()
            };
            updatedItem = items[index];
            localStorage.setItem(`gospo_${this._tableName}`, JSON.stringify(items));
            return { data: [updatedItem], error: null };
          } else {
            throw new Error("Data tidak ditemukan.");
          }
        } catch (err) {
          return { data: null, error: { message: err.message } };
        }
      },

      async delete() {
        try {
          const rawData = localStorage.getItem(`gospo_${this._tableName}`);
          let items = rawData ? JSON.parse(rawData) : [];
          
          const eqFilter = this._filters.find(f => f.type === 'eq' && f.column === 'id');
          if (!eqFilter) throw new Error("Delete memerlukan filter ID eq()");

          const deletedItem = items.find(item => String(item.id) === String(eqFilter.value));
          items = items.filter(item => String(item.id) !== String(eqFilter.value));
          
          localStorage.setItem(`gospo_${this._tableName}`, JSON.stringify(items));
          return { data: [deletedItem], error: null };
        } catch (err) {
          return { data: null, error: { message: err.message } };
        }
      }
    };
  }
}

// Inisialisasi client yang tepat
export const supabase = isRealSupabase 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : new MockSupabaseClient();

export const isMockMode = !isRealSupabase;
