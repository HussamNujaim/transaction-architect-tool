import React, { useState } from 'react';
import {
    Plus,
    Trash2,
    Database,
    ArrowRight,
    Code,
    Layers,
    Settings,
    Copy,
    ChevronDown
} from 'lucide-react';

const Card = ({ children, className = "" }) => (
    <div className={`bg-white rounded-lg shadow-sm border border-slate-200 ${className}`}>
        {children}
    </div>
);

const Button = ({ children, onClick, variant = "primary", size = "md", className = "", disabled = false }) => {
    const baseStyle = "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 rounded-md";

    const variants = {
        primary: "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500",
        secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 focus:ring-indigo-500",
        danger: "bg-red-50 text-red-600 hover:bg-red-100 focus:ring-red-500",
        ghost: "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    };

    const sizes = {
        sm: "px-3 py-1.5 text-xs",
        md: "px-4 py-2 text-sm",
        icon: "p-2"
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            {children}
        </button>
    );
};

const Input = ({ label, value, onChange, placeholder, className = "" }) => (
    <div className={`flex flex-col gap-1 ${className}`}>
        {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>}
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
        />
    </div>
);

const LANGUAGES = {
    SPRING: { id: 'spring', label: 'Spring Boot (Java)', fileExt: 'java' },
    CSHARP: { id: 'csharp', label: 'C# (ASP.NET Core)', fileExt: 'cs' },
    NODE: { id: 'node', label: 'Node.js (Express)', fileExt: 'js' },
    NEST: { id: 'nest', label: 'NestJS (TypeScript)', fileExt: 'ts' },
    FLASK: { id: 'flask', label: 'Flask (Python)', fileExt: 'py' },
    FASTAPI: { id: 'fastapi', label: 'FastAPI (Python)', fileExt: 'py' }
};

export default function App() {
    // --- State ---
    const [activeTab, setActiveTab] = useState('editor'); // editor | preview
    const [selectedLang, setSelectedLang] = useState(LANGUAGES.SPRING.id);
    const [serviceName, setServiceName] = useState('AppointmentBooking');
    const [methodName, setMethodName] = useState('bookNewPatientAppointment');

    // Entities: { id, name, fields: [] }
    const [entities, setEntities] = useState([
        { id: 1, name: 'Patient', fields: ['firstName', 'lastName', 'email'] },
        { id: 2, name: 'Appointment', fields: ['date', 'doctorId', 'status'] },
        { id: 3, name: 'Invoice', fields: ['amount', 'status'] }
    ]);

    // Steps: { id, type, entityId, varName, linkToPrev }
    const [steps, setSteps] = useState([
        { id: 1, type: 'save', entityId: 1, varName: 'savedPatient', comment: 'Register the new patient' },
        { id: 2, type: 'save', entityId: 2, varName: 'newAppointment', linkTo: 'savedPatient', comment: 'Book appointment for patient' },
        { id: 3, type: 'update', entityId: 3, varName: 'invoice', comment: 'Generate initial invoice' }
    ]);

    // --- Logic ---

    const addEntity = () => {
        const newId = Math.max(...entities.map(e => e.id), 0) + 1;
        setEntities([...entities, { id: newId, name: `Entity${newId}`, fields: [] }]);
    };

    const updateEntity = (id, field, value) => {
        setEntities(entities.map(e => e.id === id ? { ...e, [field]: value } : e));
    };

    const removeEntity = (id) => {
        setEntities(entities.filter(e => e.id !== id));
        setSteps(steps.filter(s => s.entityId !== id));
    };

    const addStep = () => {
        const newId = Math.max(...steps.map(s => s.id), 0) + 1;
        const firstEntity = entities[0] ? entities[0].id : null;
        if (!firstEntity) return;

        setSteps([...steps, {
            id: newId,
            type: 'save',
            entityId: firstEntity,
            varName: `variable${newId}`,
            comment: 'Process step'
        }]);
    };

    const updateStep = (id, field, value) => {
        setSteps(steps.map(s => s.id === id ? { ...s, [field]: value } : s));
    };

    const removeStep = (id) => {
        setSteps(steps.filter(s => s.id !== id));
    };

    const moveStep = (index, direction) => {
        if ((direction === -1 && index === 0) || (direction === 1 && index === steps.length - 1)) return;
        const newSteps = [...steps];
        const temp = newSteps[index];
        newSteps[index] = newSteps[index + direction];
        newSteps[index + direction] = temp;
        setSteps(newSteps);
    };

    // --- Code Generators ---

    const getUsedEntities = () => {
        const usedEntityIds = [...new Set(steps.map(s => s.entityId))];
        return entities.filter(e => usedEntityIds.includes(e.id));
    };

    // 1. Spring Boot
    const generateSpring = (usedEntities) => {
        let code = `package com.hospital.management.service;\n\n`;
        code += `import org.springframework.stereotype.Service;\n`;
        code += `import org.springframework.transaction.annotation.Transactional;\n`;
        code += `import lombok.RequiredArgsConstructor;\n`;
        code += `import lombok.extern.slf4j.Slf4j;\n`;
        usedEntities.forEach(e => {
            code += `import com.hospital.management.entity.${e.name};\n`;
            code += `import com.hospital.management.repository.${e.name}Repository;\n`;
        });
        code += `\n@Service\n@RequiredArgsConstructor\n@Slf4j\n`;
        code += `public class ${serviceName}Service {\n\n`;
        usedEntities.forEach(e => code += `    private final ${e.name}Repository ${e.name.toLowerCase()}Repository;\n`);
        code += `\n    @Transactional(rollbackFor = Exception.class)\n`;
        code += `    public void ${methodName}(${entities[0] ? entities[0].name + ' input' : ''}) {\n`;
        code += `        log.info("Starting transaction: ${methodName}");\n\n`;

        steps.forEach((step, index) => {
            const e = entities.find(ent => ent.id === step.entityId);
            if (!e) return;
            code += `        // Step ${index + 1}: ${step.comment}\n`;
            if (step.type === 'save') {
                code += index === 0
                    ? `        ${e.name} ${step.varName} = ${e.name.toLowerCase()}Repository.save(input);\n`
                    : `        ${e.name} ${step.varName} = new ${e.name}();\n        // TODO: Set fields\n        ${step.varName} = ${e.name.toLowerCase()}Repository.save(${step.varName});\n`;
            } else if (step.type === 'update') {
                code += `        ${e.name} ${step.varName} = ${e.name.toLowerCase()}Repository.findById(1L).orElseThrow();\n        ${e.name.toLowerCase()}Repository.save(${step.varName});\n`;
            } else {
                code += `        ${e.name.toLowerCase()}Repository.deleteById(1L);\n`;
            }
            code += `\n`;
        });
        code += `        log.info("Transaction completed successfully");\n    }\n}`;
        return code;
    };

    // 2. C# ASP.NET Core
    const generateCSharp = (usedEntities) => {
        let code = `using System;\nusing System.Threading.Tasks;\nusing Microsoft.EntityFrameworkCore;\nusing Hospital.Management.Data;\nusing Hospital.Management.Entities;\n\n`;
        code += `namespace Hospital.Management.Services\n{\n`;
        code += `    public class ${serviceName}Service\n    {\n`;
        code += `        private readonly ApplicationDbContext _context;\n\n`;
        code += `        public ${serviceName}Service(ApplicationDbContext context)\n        {\n            _context = context;\n        }\n\n`;
        code += `        public async Task ${methodName}(${entities[0] ? entities[0].name + ' input' : ''})\n        {\n`;
        code += `            using var transaction = await _context.Database.BeginTransactionAsync();\n            try\n            {\n`;

        steps.forEach((step, index) => {
            const e = entities.find(ent => ent.id === step.entityId);
            if(!e) return;
            code += `                // Step ${index + 1}: ${step.comment}\n`;
            if (step.type === 'save') {
                code += index === 0
                    ? `                _context.${e.name}s.Add(input);\n                await _context.SaveChangesAsync();\n`
                    : `                var ${step.varName} = new ${e.name}();\n                // TODO: Set properties\n                _context.${e.name}s.Add(${step.varName});\n                await _context.SaveChangesAsync();\n`;
            } else if (step.type === 'update') {
                code += `                var ${step.varName} = await _context.${e.name}s.FindAsync(1);\n                // TODO: Update properties\n                await _context.SaveChangesAsync();\n`;
            } else {
                code += `                var toDelete = await _context.${e.name}s.FindAsync(1);\n                if(toDelete != null) _context.${e.name}s.Remove(toDelete);\n                await _context.SaveChangesAsync();\n`;
            }
            code += `\n`;
        });

        code += `                await transaction.CommitAsync();\n`;
        code += `            }\n            catch (Exception)\n            {\n                await transaction.RollbackAsync();\n                throw;\n            }\n        }\n    }\n}`;
        return code;
    };

    // 3. Node (Express)
    const generateNode = (usedEntities) => {
        let code = `const db = require('../models');\n\n`;
        code += `class ${serviceName}Service {\n`;
        code += `  /**\n   * Executes ${methodName} transactionally\n   */\n`;
        code += `  async ${methodName}(inputData) {\n`;
        code += `    // Starting transaction\n`;
        code += `    const t = await db.sequelize.transaction();\n\n`;
        code += `    try {\n`;

        steps.forEach((step, index) => {
            const e = entities.find(ent => ent.id === step.entityId);
            if(!e) return;
            code += `      // Step ${index+1}: ${step.comment}\n`;
            if(step.type === 'save') {
                code += `      const ${step.varName} = await db.${e.name}.create(${index === 0 ? 'inputData' : '{}'}, { transaction: t });\n`;
            } else if (step.type === 'update') {
                code += `      const ${step.varName} = await db.${e.name}.findByPk(1, { transaction: t });\n`;
                code += `      if (${step.varName}) await ${step.varName}.save({ transaction: t });\n`;
            } else {
                code += `      await db.${e.name}.destroy({ where: { id: 1 }, transaction: t });\n`;
            }
            code += `\n`;
        });

        code += `      await t.commit();\n`;
        code += `      return true;\n`;
        code += `    } catch (error) {\n`;
        code += `      await t.rollback();\n      throw error;\n    }\n  }\n}\n\n`;
        code += `module.exports = new ${serviceName}Service();`;
        return code;
    };

    // 4. NestJS
    const generateNest = (usedEntities) => {
        let code = `import { Injectable } from '@nestjs/common';\n`;
        code += `import { DataSource } from 'typeorm';\n`;
        usedEntities.forEach(e => code += `import { ${e.name} } from '../entities/${e.name.toLowerCase()}.entity';\n`);
        code += `\n@Injectable()\nexport class ${serviceName}Service {\n`;
        code += `  constructor(private dataSource: DataSource) {}\n\n`;
        code += `  async ${methodName}(${entities[0] ? 'input: ' + entities[0].name : ''}): Promise<void> {\n`;
        code += `    await this.dataSource.manager.transaction(async transactionalEntityManager => {\n`;

        steps.forEach((step, index) => {
            const e = entities.find(ent => ent.id === step.entityId);
            if(!e) return;
            code += `      // Step ${index+1}: ${step.comment}\n`;
            if (step.type === 'save') {
                code += index === 0
                    ? `      const ${step.varName} = await transactionalEntityManager.save(${e.name}, input);\n`
                    : `      const ${step.varName} = new ${e.name}();\n      // TODO: Populate\n      await transactionalEntityManager.save(${step.varName});\n`;
            } else if (step.type === 'update') {
                code += `      await transactionalEntityManager.update(${e.name}, { id: 1 }, { /* updates */ });\n`;
            } else {
                code += `      await transactionalEntityManager.delete(${e.name}, { id: 1 });\n`;
            }
            code += `\n`;
        });
        code += `    });\n  }\n}`;
        return code;
    };

    // 5. Flask
    const generateFlask = (usedEntities) => {
        let code = `from app import db\n`;
        usedEntities.forEach(e => code += `from app.models import ${e.name}\n`);
        code += `\nclass ${serviceName}Service:\n`;
        code += `    @staticmethod\n    def ${methodName.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)}(input_data):\n`;
        code += `        try:\n`;

        steps.forEach((step, index) => {
            const e = entities.find(ent => ent.id === step.entityId);
            if(!e) return;
            code += `            # Step ${index+1}: ${step.comment}\n`;
            if (step.type === 'save') {
                code += index === 0
                    ? `            ${step.varName} = ${e.name}(**input_data)\n            db.session.add(${step.varName})\n`
                    : `            ${step.varName} = ${e.name}()\n            # TODO: Populate fields\n            db.session.add(${step.varName})\n`;
            } else if (step.type === 'update') {
                code += `            ${step.varName} = ${e.name}.query.get(1)\n            # TODO: Update fields\n`;
            } else {
                code += `            ${e.name}.query.filter_by(id=1).delete()\n`;
            }
            code += `\n`;
        });
        code += `            db.session.commit()\n`;
        code += `        except Exception as e:\n            db.session.rollback()\n            raise e\n`;
        return code;
    };

    // 6. FastAPI
    const generateFastAPI = (usedEntities) => {
        let code = `from fastapi import Depends, HTTPException\n`;
        code += `from sqlalchemy.orm import Session\n`;
        code += `from .database import get_db\n`;
        usedEntities.forEach(e => code += `from .models import ${e.name}\n`);
        code += `\n# In a real app, this would be in a CRUD module or Service class\n`;
        code += `async def ${methodName.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)}(${entities[0] ? 'input_data: dict, ' : ''}db: Session = Depends(get_db)):\n`;
        code += `    try:\n`;

        steps.forEach((step, index) => {
            const e = entities.find(ent => ent.id === step.entityId);
            if(!e) return;
            code += `        # Step ${index+1}: ${step.comment}\n`;
            if (step.type === 'save') {
                code += index === 0
                    ? `        ${step.varName} = ${e.name}(**input_data)\n        db.add(${step.varName})\n        db.flush() # Flush to get IDs if needed, commit at end\n`
                    : `        ${step.varName} = ${e.name}()\n        # TODO: Populate\n        db.add(${step.varName})\n`;
            } else if (step.type === 'update') {
                code += `        ${step.varName} = db.query(${e.name}).filter(${e.name}.id == 1).first()\n        # TODO: Update\n`;
            } else {
                code += `        db.query(${e.name}).filter(${e.name}.id == 1).delete()\n`;
            }
            code += `\n`;
        });
        code += `        db.commit()\n`;
        code += `    except Exception as e:\n        db.rollback()\n        raise e\n`;
        return code;
    };

    // Main Generator Switch
    const generateCode = () => {
        const used = getUsedEntities();
        switch (selectedLang) {
            case LANGUAGES.CSHARP.id: return generateCSharp(used);
            case LANGUAGES.NODE.id: return generateNode(used);
            case LANGUAGES.NEST.id: return generateNest(used);
            case LANGUAGES.FLASK.id: return generateFlask(used);
            case LANGUAGES.FASTAPI.id: return generateFastAPI(used);
            default: return generateSpring(used);
        }
    };

    const generateEntityCode = (entity) => {
        switch (selectedLang) {
            case LANGUAGES.CSHARP.id:
                return `public class ${entity.name}\n{\n    public int Id { get; set; }\n${entity.fields.map(f => `    public string ${f} { get; set; }`).join('\n')}\n}`;
            case LANGUAGES.NODE.id:
                return `// Sequelize Model\nmodule.exports = (sequelize, DataTypes) => {\n  const ${entity.name} = sequelize.define("${entity.name}", {\n${entity.fields.map(f => `    ${f}: DataTypes.STRING`).join(',\n')}\n  });\n  return ${entity.name};\n};`;
            case LANGUAGES.NEST.id:
                return `@Entity()\nexport class ${entity.name} {\n  @PrimaryGeneratedColumn()\n  id: number;\n\n${entity.fields.map(f => `  @Column()\n  ${f}: string;`).join('\n')}\n}`;
            case LANGUAGES.FLASK.id:
            case LANGUAGES.FASTAPI.id:
                return `class ${entity.name}(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n${entity.fields.map(f => `    ${f} = db.Column(db.String(80))`).join('\n')}`;
            default: // Java
                return `@Entity\n@Data\n@NoArgsConstructor\npublic class ${entity.name} {\n    @Id\n    @GeneratedValue\n    private Long id;\n\n${entity.fields.map(f => `    private String ${f};`).join('\n')}\n}`;
        }
    };

    const currentLangLabel = Object.values(LANGUAGES).find(l => l.id === selectedLang)?.label;
    const currentExt = Object.values(LANGUAGES).find(l => l.id === selectedLang)?.fileExt;

    return (
        <div className="flex flex-col h-screen bg-slate-100 text-slate-800 font-sans overflow-hidden">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-600 rounded-lg shadow-indigo-200">
                        <Layers className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Transaction Architect</h1>
                        <p className="text-xs text-slate-500">Design complex transactional flows visually</p>
                    </div>
                </div>

                {/* Language Selector */}
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <button className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-md hover:bg-slate-100 transition-colors">
                            {currentLangLabel}
                            <ChevronDown className="w-4 h-4" />
                        </button>
                        <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-slate-200 rounded-lg shadow-lg hidden group-hover:block z-50">
                            {Object.values(LANGUAGES).map(lang => (
                                <button
                                    key={lang.id}
                                    onClick={() => setSelectedLang(lang.id)}
                                    className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 ${selectedLang === lang.id ? 'text-indigo-600 font-semibold bg-indigo-50' : 'text-slate-700'}`}
                                >
                                    {lang.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="h-6 w-px bg-slate-200 mx-2"></div>

                    <div className="flex items-center gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setActiveTab('editor')} className={activeTab === 'editor' ? 'bg-slate-100 ring-2 ring-slate-200' : ''}>
                            <Settings className="w-4 h-4 mr-2" /> Editor
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setActiveTab('preview')} className={activeTab === 'preview' ? 'bg-slate-100 ring-2 ring-slate-200' : ''}>
                            <Code className="w-4 h-4 mr-2" /> Code
                        </Button>
                        <Button variant="primary" size="sm" onClick={() => { navigator.clipboard.writeText(generateCode()); alert('Code copied!') }}>
                            <Copy className="w-4 h-4 mr-2" /> Copy
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">

                {/* Left Sidebar: Entities */}
                <div className="w-80 bg-white border-r border-slate-200 flex flex-col z-0">
                    <div className="p-4 border-b border-slate-100 bg-slate-50">
                        <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                            <Database className="w-4 h-4" /> Domain Entities
                        </h2>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {entities.map(entity => (
                            <Card key={entity.id} className="p-3 border-l-4 border-l-indigo-500 hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-2">
                                    <input
                                        className="font-bold text-slate-800 bg-transparent focus:bg-slate-50 px-1 -ml-1 rounded w-full focus:outline-none"
                                        value={entity.name}
                                        onChange={(e) => updateEntity(entity.id, 'name', e.target.value)}
                                    />
                                    <button onClick={() => removeEntity(entity.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    <div className="text-xs text-slate-500 font-mono bg-slate-50 p-2 rounded">
                                        {entity.fields.length > 0 ? entity.fields.join(', ') : 'No fields defined'}
                                    </div>
                                    <div className="flex gap-1">
                                        <input
                                            placeholder="Add field..."
                                            className="text-xs px-2 py-1 border rounded flex-1 focus:outline-none focus:border-indigo-500"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    const newFields = [...entity.fields, e.target.value];
                                                    updateEntity(entity.id, 'fields', newFields);
                                                    e.target.value = '';
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </Card>
                        ))}

                        <Button variant="secondary" onClick={addEntity} className="w-full border-dashed">
                            <Plus className="w-4 h-4 mr-2" /> Add Entity
                        </Button>
                    </div>
                </div>

                {/* Center: Transaction Flow */}
                {activeTab === 'editor' && (
                    <div className="flex-1 bg-slate-50 flex flex-col min-w-0">
                        <div className="p-6 border-b border-slate-200 bg-white flex flex-wrap gap-6 items-end">
                            <div className="flex-1 min-w-[200px]">
                                <Input
                                    label="Service Name"
                                    value={serviceName}
                                    onChange={setServiceName}
                                    placeholder="e.g. AppointmentService"
                                />
                            </div>
                            <div className="flex-1 min-w-[200px]">
                                <Input
                                    label="Transaction Method"
                                    value={methodName}
                                    onChange={setMethodName}
                                    placeholder="e.g. bookAppointment"
                                />
                            </div>
                            <div className="pb-2 text-sm text-slate-500 flex items-center gap-1">
                <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold border border-green-200">
                    {selectedLang === LANGUAGES.SPRING.id && '@Transactional'}
                    {selectedLang === LANGUAGES.CSHARP.id && 'BeginTransaction()'}
                    {selectedLang === LANGUAGES.NODE.id && 'sequelize.transaction()'}
                    {selectedLang === LANGUAGES.NEST.id && 'manager.transaction()'}
                    {selectedLang === LANGUAGES.FLASK.id && 'db.session.commit()'}
                    {selectedLang === LANGUAGES.FASTAPI.id && 'db.commit()'}
                </span>
                                will be applied automatically
                            </div>
                        </div>

                        <div className="flex-1 p-8 overflow-y-auto">
                            <div className="max-w-3xl mx-auto space-y-6">

                                {/* Start Node */}
                                <div className="flex justify-center">
                                    <div className="bg-slate-800 text-white px-4 py-1.5 rounded-full text-sm font-medium shadow-lg shadow-slate-200">
                                        Start Transaction
                                    </div>
                                </div>

                                {/* Steps */}
                                <div className="relative space-y-6">
                                    {/* Vertical Line */}
                                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-200 -z-10 transform -translate-x-1/2"></div>

                                    {steps.map((step, index) => (
                                        <div key={step.id} className="relative bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all group">
                                            <div className="absolute -left-12 top-1/2 transform -translate-y-1/2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => moveStep(index, -1)} className="p-1 bg-white border rounded hover:bg-slate-50"><ArrowRight className="w-3 h-3 -rotate-90" /></button>
                                                <button onClick={() => moveStep(index, 1)} className="p-1 bg-white border rounded hover:bg-slate-50"><ArrowRight className="w-3 h-3 rotate-90" /></button>
                                            </div>

                                            <div className="flex gap-4">
                                                <div className="flex flex-col justify-center items-center gap-2 min-w-[40px]">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold border border-indigo-100">
                                                        {index + 1}
                                                    </div>
                                                </div>

                                                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-3">
                                                        <div>
                                                            <label className="text-xs font-semibold text-slate-400">Action</label>
                                                            <div className="flex gap-2 mt-1">
                                                                {['save', 'update', 'delete'].map(type => (
                                                                    <button
                                                                        key={type}
                                                                        onClick={() => updateStep(step.id, 'type', type)}
                                                                        className={`px-3 py-1 text-xs rounded-md border capitalize ${step.type === type ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-medium' : 'bg-white border-slate-200 text-slate-600'}`}
                                                                    >
                                                                        {type}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs font-semibold text-slate-400">Target Entity</label>
                                                            <select
                                                                className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                                                                value={step.entityId}
                                                                onChange={(e) => updateStep(step.id, 'entityId', Number(e.target.value))}
                                                            >
                                                                {entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                                                            </select>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-3">
                                                        <Input
                                                            label="Variable Name"
                                                            value={step.varName}
                                                            onChange={(val) => updateStep(step.id, 'varName', val)}
                                                            placeholder="e.g. newPatient"
                                                        />
                                                        <Input
                                                            label="Code Comment"
                                                            value={step.comment}
                                                            onChange={(val) => updateStep(step.id, 'comment', val)}
                                                            placeholder="Brief description"
                                                        />
                                                    </div>
                                                </div>

                                                <button onClick={() => removeStep(step.id)} className="text-slate-300 hover:text-red-500 self-start">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        onClick={addStep}
                                        className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 font-medium"
                                    >
                                        <Plus className="w-5 h-5" /> Add Transaction Step
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Right/Main: Preview */}
                {activeTab === 'preview' && (
                    <div className="flex-1 bg-slate-900 text-slate-300 overflow-hidden flex flex-col">
                        <div className="p-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
                            <h3 className="font-mono text-sm text-green-400">{serviceName}Service.{currentExt}</h3>
                            <div className="text-xs text-slate-500">Generated {currentLangLabel}</div>
                        </div>
                        <div className="flex-1 overflow-auto p-6">
                    <pre className="font-mono text-sm leading-relaxed text-slate-300">
                        {generateCode()}
                    </pre>
                        </div>

                        {/* Entity Previews */}
                        <div className="h-1/3 border-t border-slate-700 bg-slate-950 p-4 overflow-auto">
                            <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-4 font-bold">Related Entities</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {entities.filter(e => steps.some(s => s.entityId === e.id)).map(e => (
                                    <div key={e.id} className="bg-slate-900 p-3 rounded border border-slate-800">
                                        <div className="text-xs text-indigo-400 font-bold mb-2">{e.name}.{currentExt}</div>
                                        <pre className="text-[10px] text-slate-500 font-mono">
                                    {generateEntityCode(e)}
                                </pre>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}