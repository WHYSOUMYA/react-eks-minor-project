import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1> CI/CD Pipeline Demo</h1>
        <p>React App deployed via Jenkins → Docker → Amazon EKS</p>
        <div className="badges">
          <span className="badge">Jenkins</span>
          <span className="badge">Docker</span>
          <span className="badge">SonarQube</span>
          <span className="badge">Trivy</span>
          <span className="badge">Terraform</span>
          <span className="badge">Amazon EKS</span>
        </div>
      </header>
    </div>
  );
}

export default App;
