export default function ErrorCard({ message = 'Something went wrong. Please try again.' }) {
  return (
    <div style={{
      margin: '20px auto', maxWidth: '600px', padding: '24px',
      background: '#fff3f3', border: '1px solid #f5c2c7',
      borderRadius: '12px', textAlign: 'center',
      fontFamily: 'Poppins, sans-serif', boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⚠️</div>
      <p style={{ color: '#842029', fontWeight: 600, margin: 0 }}>{message}</p>
    </div>
  );
}
