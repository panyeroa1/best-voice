/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { useTools, Template } from '../../../lib/state';

const welcomeContent: Record<Template, { title: string; description: string }> = {
  'customer-support': {
    title: 'Beatrice',
    description: 'Senior Broker (L’Étoile)',
  },
  'leo': {
    title: 'Leo',
    description: 'Eburon Estate Broker',
  },
  'personal-assistant': {
    title: 'Assistant',
    description: 'Personal AI',
  },
  'navigation-system': {
    title: 'Nav',
    description: 'Navigation System',
  },
};

const WelcomeScreen: React.FC = () => {
  const { template, setTemplate } = useTools();
  const { title, description } = welcomeContent[template];

  return (
    <div className="welcome-screen">
      <div className="contact-card">
        <div className="contact-avatar">
          <span className="material-symbols-outlined" style={{fontSize: '48px'}}>person</span>
        </div>
        
        <div className="title-selector">
          <select 
            value={template} 
            onChange={(e) => setTemplate(e.target.value as Template)}
          >
            <option value="leo">Leo</option>
            <option value="customer-support">Beatrice</option>
            <option value="personal-assistant">Assistant</option>
            <option value="navigation-system">Nav</option>
          </select>
        </div>
        
        <p className="welcome-description">{description}</p>
        
        <p style={{fontSize:'12px', color:'#555', marginTop:'10px'}}>
          Tap the green button to call
        </p>
      </div>
    </div>
  );
};

export default WelcomeScreen;