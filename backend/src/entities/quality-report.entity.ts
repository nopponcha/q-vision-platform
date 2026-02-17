import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export interface TestResult {
  name: string;
  status: 'PASSED' | 'FAILED';
  duration: number;
  error?: string;
}

@Entity('quality_reports')
export class QualityReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  projectName: string;

  @Column()
  featureName: string; // เปลี่ยนจาก serviceName

  @Column()
  sprintName: string; 

  @Column('int')
  passed: number;

  @Column('int')
  failed: number;

  @Column('float')
  duration: number;

  @Column()
  status: string;

  @Column({ nullable: true })
  reportUrl: string;

  @CreateDateColumn({ 
    type: 'timestamptz', // เปลี่ยนจาก timestamp เป็น timestamptz
    precision: 3, 
    default: () => 'CURRENT_TIMESTAMP(3)' 
  })
  createdAt: Date;
}