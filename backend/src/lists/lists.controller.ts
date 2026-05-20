import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ListsService } from './lists.service';
import { ListsValidationService } from './lists.validation.service';
import { CreateListDto } from './dto/create-list.dto';

@Controller('lists')
export class ListsController {
  constructor(
    private readonly listsService: ListsService,
    private readonly validationService: ListsValidationService,
  ) {}

  @Get()
  async findAll() {
    return this.listsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const list = await this.listsService.findById(id);
    if (!list) {
      throw new NotFoundException(`List with ID "${id}" not found`);
    }
    return list;
  }

  @Post()
  async create(@Body() dto: CreateListDto) {
    const result = await this.validationService.validate(dto.pokemon);

    if (!result.valid) {
      throw new BadRequestException({
        message: 'List validation failed',
        errors: result.errors,
      });
    }

    return this.listsService.create({
      name: dto.name,
      pokemon: result.verifiedEntries,
      totalWeight: result.totalWeight,
      uniqueSpeciesCount: result.uniqueSpeciesCount,
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.listsService.remove(id);
    return { deleted: true };
  }
}
