export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', minHeight: '200px', gap: '16px'
    }}>
      <div style={{
        width: '48px', height: '48px',
        border: '5px solid #caf0f8',
        borderTopColor: '#0a5cc2',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }}/>
      <p style={{ color: '#0077b6', fontFamily: 'Poppins, sans-serif', fontWeight: 500 }}>{message}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
